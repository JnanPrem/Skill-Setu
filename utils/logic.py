def generate_learning_path(user_skills, target_role, skill_data):
    user_skills_lower = [s.strip().lower() for s in user_skills]

    required_skills = skill_data.get(target_role, {})
    if not required_skills:
        return [], [], 0

    total_weight = sum(required_skills.values())
    user_score = 0
    missing_skills = []

    for skill, weight in required_skills.items():
        if skill.lower() in user_skills_lower:
            user_score += weight
        else:
            missing_skills.append((skill, weight))

    score = int((user_score / total_weight) * 100) if total_weight > 0 else 0

    missing_skills.sort(key=lambda x: x[1], reverse=True)

    learning_path = []
    for i, (skill, weight) in enumerate(missing_skills):
        learning_path.append({
            "step": i + 1,
            "skill": skill,
            "priority": "High" if weight >= 3 else "Medium"
        })

    missing_skill_names = [s[0] for s in missing_skills]

    return learning_path, missing_skill_names, score


def generate_timeline(missing_skills):
    ideal_order = [
        "python",
        "sql",
        "sql/nosql",
        "mysql",
        "postgresql",
        "mongodb",
        "statistics",
        "machine learning",
        "deep learning",
        "html",
        "css",
        "javascript",
        "react",
        "node.js",
        "data visualization",
        "excel",
    ]

    skill_duration = {
        "python": 1,
        "sql": 1,
        "sql/nosql": 1,
        "mysql": 1,
        "postgresql": 1,
        "mongodb": 1,
        "statistics": 1,
        "machine learning": 2,
        "deep learning": 2,
        "html": 1,
        "css": 1,
        "javascript": 2,
        "react": 2,
        "node.js": 2,
        "data visualization": 1,
        "excel": 1,
    }

    sorted_skills = sorted(
        missing_skills,
        key=lambda x: ideal_order.index(x.lower()) if x.lower() in ideal_order else 999
    )

    timeline = []
    current_month = 1

    for skill in sorted_skills:
        duration = skill_duration.get(skill.lower(), 1)

        if duration == 1:
            timeline.append({
                "month": f"Month {current_month}",
                "skills": [skill]
            })
            current_month += 1
        else:
            timeline.append({
                "month": f"Month {current_month}–{current_month + duration - 1}",
                "skills": [skill]
            })
            current_month += duration

    return timeline
