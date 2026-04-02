import os
import json
import math

from flask import Flask, render_template, request, jsonify

from utils.logic import generate_learning_path, generate_timeline
from utils.ml_model import match_skills
from database import init_db, get_connection

app = Flask(__name__)

# Initialize DB
init_db()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, 'data', 'skills.json')) as f:
    skill_data = json.load(f)

with open(os.path.join(BASE_DIR, 'data', 'courses.json')) as f:
    course_data = json.load(f)

# Maps user-input variants to canonical skill names used in skills.json
# This is used for BOTH AI Insights feedback and skill score matching
SKILL_ALIASES = {
    "mysql":      "SQL/NoSQL",
    "postgresql": "SQL/NoSQL",
    "postgres":   "SQL/NoSQL",
    "mongodb":    "SQL/NoSQL",
    "nosql":      "SQL/NoSQL",
    "sql/nosql":  "SQL/NoSQL",
}

# PostgreSQL is also a direct skill in Data Scientist / Data Analyst roles
POSTGRESQL_ROLES = {"Data Scientist", "Data Analyst"}
SQL_ALIASES_FOR_SCORE = {
    "mysql", "postgresql", "postgres", "mongodb", "nosql"
}


def normalize_skill(skill, target_role=None):
    """Return the canonical skill name for the given role context."""
    s = skill.strip().lower()
    # For Web Developer, MySQL/PostgreSQL/MongoDB all satisfy SQL/NoSQL
    if s in SQL_ALIASES_FOR_SCORE:
        if target_role in POSTGRESQL_ROLES:
            # In Data Scientist / Data Analyst, postgresql is its own skill
            if s in ("postgresql", "postgres"):
                return "PostgreSQL"
            return "SQL"
        return "SQL/NoSQL"
    return skill.strip()


def generate_resume_feedback(user_skills_raw, target_role, skill_data):
    """Generate AI Insights feedback with correct alias handling."""
    # Build a set of what the user actually covers (by canonical skill)
    covered = set()
    for s in user_skills_raw:
        canonical = normalize_skill(s, target_role)
        covered.add(canonical.lower())
        covered.add(s.strip().lower())  # also keep original

    required_skills = skill_data.get(target_role, {})
    feedback = []

    for skill in required_skills:
        if skill.lower() not in covered:
            feedback.append(f"You should learn {skill} to improve your profile.")

    if not feedback:
        feedback.append("Your profile is well aligned with the selected role.")

    return feedback


def calculate_confidence(score, num_user_skills, num_missing, total_required):
    """
    Dynamic confidence calculation — NOT a simple score+5 formula.
    Factors:
      - Base: the skill score itself
      - Penalise heavily if many required skills are missing
      - Reward if user has extra relevant skills beyond the role
      - Apply a sigmoid-like smoothing so high/low ends aren't trivially clamped
    """
    if total_required == 0:
        return 0

    coverage_ratio = (total_required - num_missing) / total_required  # 0..1
    extra_skills_bonus = min(num_user_skills / max(total_required, 1) - 1, 0.3)  # up to +30
    extra_skills_bonus = max(extra_skills_bonus, 0) * 100

    # Weighted blend: coverage dominates, bonus rewards breadth
    raw = (coverage_ratio * 90) + extra_skills_bonus

    # Sigmoid-ish smoothing: compress extremes
    # Use a logistic-style curve centred at 50
    x = (raw - 50) / 20
    sigmoid = 1 / (1 + math.exp(-x))
    # Map sigmoid 0..1 → confidence 10..95 (never fully 0 or 100)
    confidence = int(10 + sigmoid * 85)

    return min(95, max(5, confidence))


@app.route('/')
def home():
    return render_template('index.html')


@app.route('/dashboard')
def dashboard():
    roles = list(skill_data.keys())
    return render_template('dashboard.html', roles=roles)


@app.route('/about')
def about():
    return render_template('about.html')


@app.route('/generate', methods=['POST'])
def generate():
    data = request.json or {}

    raw_skills = data.get('skills', [])
    target_role = data.get('role')

    # convert string → list
    if isinstance(raw_skills, str):
        raw_skills = [raw_skills]

    # Handle 'None' skill (absolute beginner)
    if raw_skills == ['None'] or raw_skills == ['none']:
        raw_skills = []

    # optional role
    if not target_role or target_role not in skill_data:
        target_role = list(skill_data.keys())[0]

    required_skills = skill_data.get(target_role, {})
    total_required = len(required_skills)

    # AI Skill Extraction
    user_text = " ".join(raw_skills) if raw_skills else ""
    try:
        ai_skills = match_skills(user_text) if user_text else []
    except Exception:
        ai_skills = []

    # Merge user + AI skills (keep originals for alias resolution)
    all_raw_skills = list(set([s.strip() for s in raw_skills + ai_skills]))

    # Normalise skills for score calculation
    normalised_skills = list(set([
        normalize_skill(s, target_role) for s in all_raw_skills
    ]))

    # Core Logic (uses normalised skills so aliases are matched correctly)
    path, missing_skills, score = generate_learning_path(
        normalised_skills, target_role, skill_data
    )

    timeline = generate_timeline(missing_skills)

    # Course Matching
    skill_map = {k.strip().lower(): k for k in course_data.keys()}
    recommendations = {}

    for skill in missing_skills:
        skill_clean = skill.strip().lower()
        if skill_clean in skill_map:
            original_key = skill_map[skill_clean]
            recommendations[original_key] = course_data[original_key]

    # AI Insights (uses raw skills so aliases are resolved correctly per role)
    feedback = generate_resume_feedback(all_raw_skills, target_role, skill_data)

    # Dynamic confidence (not score+5)
    num_missing = len(missing_skills)
    num_user_skills = len(all_raw_skills)
    confidence = calculate_confidence(score, num_user_skills, num_missing, total_required)

    # DATABASE SAVE
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (skills, role) VALUES (?, ?)",
            (json.dumps(all_raw_skills), target_role)
        )
        user_id = cursor.lastrowid
        cursor.execute(
            """INSERT INTO results
            (user_id, score, learning_path, timeline, courses)
            VALUES (?, ?, ?, ?, ?)""",
            (
                user_id,
                score,
                json.dumps(path),
                json.dumps(timeline),
                json.dumps(recommendations)
            )
        )
        conn.commit()
    finally:
        conn.close()

    return jsonify({
        "learning_path": path,
        "score": score,
        "confidence": confidence,
        "courses": recommendations,
        "feedback": feedback,
        "timeline": timeline,
        "detected_skills": ai_skills
    })


@app.route('/history')
def history():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
        SELECT users.role, users.skills, results.score
        FROM users
        JOIN results ON users.id = results.user_id
        ORDER BY users.id DESC
        LIMIT 10
        """)
        data = cursor.fetchall()
    finally:
        conn.close()
    return jsonify(data)


if __name__ == '__main__':
    app.run()
