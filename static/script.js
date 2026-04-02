/* =====================================================
   Skill Setu — script.js
   Features: theme toggle, scroll reveal, multi-select
   skills input, dashboard generation, charts
   ===================================================== */

/* ============================================================
   THEME SYSTEM
   ============================================================ */
function setTheme(theme) {
  applyTheme(theme);
  localStorage.setItem('ss-theme', theme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-theme-btn]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeBtn === theme);
  });
}

// Apply saved theme immediately (applyTheme is now defined above)
(function () {
  const saved = localStorage.getItem('ss-theme') || 'light';
  applyTheme(saved);
})();

/* ============================================================
   NAVBAR SCROLL EFFECT
   ============================================================ */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
})();

/* ============================================================
   MOBILE NAV TOGGLE
   ============================================================ */
(function () {
  const btn = document.getElementById('mobileToggle');
  const links = document.getElementById('navLinks');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    links.classList.toggle('mobile-open');
  });
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('mobile-open');
    }
  });
})();

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
(function () {
  const revealClasses = ['.reveal', '.reveal-left', '.reveal-right', '.reveal-scale'];
  const els = document.querySelectorAll(revealClasses.join(','));
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  els.forEach(el => obs.observe(el));
})();

/* ============================================================
   MULTI-SELECT SKILLS INPUT
   ============================================================ */
const ALL_SKILLS = [
  // Beginner
  { label: 'None',             cat: 'Beginner' },
  // Programming
  { label: 'Python',           cat: 'Programming' },
  { label: 'JavaScript',       cat: 'Programming' },
  { label: 'Java',             cat: 'Programming' },
  { label: 'C++',              cat: 'Programming' },
  { label: 'TypeScript',       cat: 'Programming' },
  { label: 'Go',               cat: 'Programming' },
  { label: 'Rust',             cat: 'Programming' },
  { label: 'PHP',              cat: 'Programming' },
  { label: 'Swift',            cat: 'Programming' },
  { label: 'Kotlin',           cat: 'Programming' },
  // Data
  { label: 'SQL',              cat: 'Data' },
  { label: 'MySQL',            cat: 'Data' },
  { label: 'PostgreSQL',       cat: 'Data' },
  { label: 'MongoDB',          cat: 'Data' },
  { label: 'Statistics',       cat: 'Data' },
  { label: 'Data Analytics',   cat: 'Data' },
  { label: 'Data Visualization',cat: 'Data' },
  { label: 'Excel',            cat: 'Data' },
  { label: 'Tableau',          cat: 'Data' },
  { label: 'Power BI',         cat: 'Data' },
  { label: 'Pandas',           cat: 'Data' },
  { label: 'NumPy',            cat: 'Data' },
  // ML / AI
  { label: 'Machine Learning', cat: 'AI / ML' },
  { label: 'Deep Learning',    cat: 'AI / ML' },
  { label: 'NLP',              cat: 'AI / ML' },
  { label: 'TensorFlow',       cat: 'AI / ML' },
  { label: 'PyTorch',          cat: 'AI / ML' },
  { label: 'Scikit-learn',     cat: 'AI / ML' },
  { label: 'Computer Vision',  cat: 'AI / ML' },
  // Web
  { label: 'HTML',             cat: 'Web' },
  { label: 'CSS',              cat: 'Web' },
  { label: 'React',            cat: 'Web' },
  { label: 'Node.js',          cat: 'Web' },
  { label: 'Vue.js',           cat: 'Web' },
  { label: 'Angular',          cat: 'Web' },
  { label: 'Django',           cat: 'Web' },
  { label: 'Flask',            cat: 'Web' },
  { label: 'FastAPI',          cat: 'Web' },
  // DevOps / Cloud
  { label: 'Docker',           cat: 'DevOps' },
  { label: 'Kubernetes',       cat: 'DevOps' },
  { label: 'CI/CD',            cat: 'DevOps' },
  { label: 'Linux',            cat: 'DevOps' },
  { label: 'Cloud Computing',  cat: 'DevOps' },
  { label: 'AWS',              cat: 'DevOps' },
  { label: 'GCP',              cat: 'DevOps' },
  { label: 'Azure',            cat: 'DevOps' },
  // Security
  { label: 'Cyber Security Fundamentals', cat: 'Security' },
  { label: 'Networking',       cat: 'Security' },
  { label: 'Penetration Testing', cat: 'Security' },
  // Design
  { label: 'Figma',            cat: 'Design' },
  { label: 'UI/UX Design',     cat: 'Design' },
  // Engineering
  { label: 'Data Structures',  cat: 'Engineering' },
  { label: 'Algorithms',       cat: 'Engineering' },
  { label: 'System Design',    cat: 'Engineering' },
  { label: 'Git',              cat: 'Engineering' },
  { label: 'GraphQL',          cat: 'Engineering' },
  { label: 'REST APIs',        cat: 'Engineering' },
];

let selectedSkills = [];
let dropdownHighlightIdx = -1;

(function initSkillsInput() {
  const textInput  = document.getElementById('skillsTextInput');
  const dropdown   = document.getElementById('skillsDropdown');
  const chipsWrap  = document.getElementById('chipsWrap');
  const hiddenInput = document.getElementById('skills');
  if (!textInput || !dropdown) return;

  // --- Render dropdown based on query ---
  function renderDropdown(query) {
    const q = query.toLowerCase().trim();
    const filtered = ALL_SKILLS.filter(s =>
      !selectedSkills.includes(s.label) &&
      (q === '' ? true : s.label.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q))
    ).slice(0, 10);

    if (filtered.length === 0) {
      dropdown.innerHTML = query
        ? `<div class="dropdown-empty">No skill found for "<strong>${escHtml(query)}</strong>"<br><small style="font-size:11px;margin-top:4px;display:block;">Press Enter to add it</small></div>`
        : `<div class="dropdown-empty">Start typing to search skills</div>`;
    } else {
      dropdown.innerHTML = filtered.map((s, i) => `
        <div class="dropdown-item${i === dropdownHighlightIdx ? ' highlighted' : ''}" data-skill="${escHtml(s.label)}">
          <span class="di-label">${highlightMatch(s.label, query)}</span>
          <span class="di-cat">${escHtml(s.cat)}</span>
        </div>
      `).join('');

      // Add click handlers
      dropdown.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('mousedown', (e) => {
          e.preventDefault();
          addSkill(item.dataset.skill);
          textInput.focus();
        });
      });
    }

    dropdown.classList.toggle('open', true);
    // Position fixed dropdown under the container
    const containerEl = document.getElementById('skillsContainer');
    if (containerEl) {
      const rect = containerEl.getBoundingClientRect();
      dropdown.style.top   = (rect.bottom + 4) + 'px';
      dropdown.style.left  = rect.left + 'px';
      dropdown.style.width = rect.width + 'px';
    }
    dropdownHighlightIdx = -1;
  }

  function highlightMatch(text, query) {
    if (!query) return escHtml(text);
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return escHtml(text);
    return escHtml(text.slice(0, idx)) +
      `<strong style="color:var(--brown)">${escHtml(text.slice(idx, idx + query.length))}</strong>` +
      escHtml(text.slice(idx + query.length));
  }

  // --- Add a skill chip ---
  function addSkill(skillLabel) {
    if (!skillLabel || selectedSkills.includes(skillLabel)) return;
    selectedSkills.push(skillLabel);
    updateHiddenInput();
    renderChips();
    textInput.value = '';
    dropdown.classList.remove('open');
  }

  // --- Remove a skill chip ---
  function removeSkill(skillLabel) {
    selectedSkills = selectedSkills.filter(s => s !== skillLabel);
    updateHiddenInput();
    renderChips();
  }

  // --- Render chips ---
  function renderChips() {
    // Remove old chips (keep the text input)
    chipsWrap.querySelectorAll('.skill-chip').forEach(el => el.remove());

    const fragment = document.createDocumentFragment();
    selectedSkills.forEach(skill => {
      const chip = document.createElement('div');
      chip.className = 'skill-chip';
      chip.innerHTML = `
        <span>${escHtml(skill)}</span>
        <button class="chip-remove" type="button" aria-label="Remove ${escHtml(skill)}">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </button>
      `;
      chip.querySelector('.chip-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        removeSkill(skill);
        textInput.focus();
      });
      fragment.appendChild(chip);
    });

    chipsWrap.insertBefore(fragment, textInput);
  }

  // --- Update hidden input value ---
  function updateHiddenInput() {
    if (hiddenInput) hiddenInput.value = selectedSkills.join(', ');
  }

  // --- Events ---
  textInput.addEventListener('input', () => {
    renderDropdown(textInput.value);
  });

  textInput.addEventListener('focus', () => {
    renderDropdown(textInput.value);
  });

  textInput.addEventListener('blur', () => {
    setTimeout(() => dropdown.classList.remove('open'), 180);
  });

  // Reposition on scroll/resize
  function repositionDropdown() {
    if (!dropdown.classList.contains('open')) return;
    const containerEl = document.getElementById('skillsContainer');
    if (containerEl) {
      const rect = containerEl.getBoundingClientRect();
      dropdown.style.top   = (rect.bottom + 4) + 'px';
      dropdown.style.left  = rect.left + 'px';
      dropdown.style.width = rect.width + 'px';
    }
  }
  window.addEventListener('scroll', repositionDropdown, { passive: true });
  window.addEventListener('resize', repositionDropdown, { passive: true });

  textInput.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.dropdown-item');

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      dropdownHighlightIdx = Math.min(dropdownHighlightIdx + 1, items.length - 1);
      items.forEach((el, i) => el.classList.toggle('highlighted', i === dropdownHighlightIdx));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      dropdownHighlightIdx = Math.max(dropdownHighlightIdx - 1, 0);
      items.forEach((el, i) => el.classList.toggle('highlighted', i === dropdownHighlightIdx));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (dropdownHighlightIdx >= 0 && items[dropdownHighlightIdx]) {
        addSkill(items[dropdownHighlightIdx].dataset.skill);
      } else if (textInput.value.trim()) {
        // Allow custom skill entry
        addSkill(textInput.value.trim());
      }
    } else if (e.key === 'Backspace' && textInput.value === '' && selectedSkills.length > 0) {
      removeSkill(selectedSkills[selectedSkills.length - 1]);
    } else if (e.key === 'Escape') {
      dropdown.classList.remove('open');
    }
  });

  // Expose for dashboard generate
  window._getSelectedSkills = () => [...selectedSkills];
})();

/* ============================================================
   DASHBOARD GENERATE
   ============================================================ */
async function generatePath() {
  const roleInput   = document.getElementById('role');
  const btn         = document.getElementById('generateBtn');
  const resultEl    = document.getElementById('result');
  if (!roleInput || !resultEl) return;

  const skills = window._getSelectedSkills ? window._getSelectedSkills() : [];
  const role   = roleInput.value;

  // Allow 'None' as a valid selection (absolute beginner)
  const effectiveSkills = skills.filter(s => s !== 'None');
  if (skills.length === 0) {
    shakeEl(document.getElementById('skillsContainer'));
    return;
  }

  setButtonLoading(btn, true);
  resultEl.innerHTML = buildLoadingHTML();

  const loadingBar  = document.getElementById('dashLoadingBar');
  const loadingText = document.getElementById('dashLoadingText');
  const messages = [
    'Analyzing your skills...',
    'Mapping role requirements...',
    'Generating your roadmap...',
    'Building timeline...',
    'Curating course recommendations...'
  ];
  let msgIdx = 0, width = 0;

  const barInterval = setInterval(() => {
    width = Math.min(width + 6, 88);
    if (loadingBar) loadingBar.style.width = width + '%';
  }, 220);

  const msgInterval = setInterval(() => {
    msgIdx = (msgIdx + 1) % messages.length;
    if (loadingText) loadingText.textContent = messages[msgIdx];
  }, 950);

  try {
    const res  = await fetch('/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills, role })
    });
    const data = await res.json();

    clearInterval(barInterval);
    clearInterval(msgInterval);
    if (loadingBar) loadingBar.style.width = '100%';

    await sleep(280);
    renderResults(data, resultEl, role);
  } catch (err) {
    clearInterval(barInterval);
    clearInterval(msgInterval);
    resultEl.innerHTML = buildErrorHTML(err.message);
  } finally {
    setButtonLoading(btn, false);
  }
}

/* ============================================================
   RESULTS RENDERING
   ============================================================ */
function renderResults(data, container, role) {
  let html = '';
  if (data.score !== undefined)          html += buildScoreCard(data, role);
  if (data.feedback && data.feedback.length) html += buildInsightsCard(data.feedback);
  if (data.learning_path && data.learning_path.length) html += buildRoadmapCard(data.learning_path);
  if (data.timeline && data.timeline.length) html += buildTimelineCard(data.timeline);
  if (data.courses && Object.keys(data.courses).length) html += buildCoursesSection(data.courses);

  container.innerHTML = html;

  requestAnimationFrame(() => {
    renderDoughnut(data.score);
    animateConfBar(data.confidence);

    // Reinitialize scroll reveal for new cards
    const els = container.querySelectorAll('.out-section');
    els.forEach((el, i) => {
      el.style.animationDelay = `${i * 0.07}s`;
    });
  });
}

/* ---- Score Card ---- */
function buildScoreCard(data, role) {
  const scoreColor = data.score >= 70 ? '#4ADE80' : data.score >= 40 ? '#FBBF24' : '#F87171';
  return `
  <div class="out-section" style="animation-delay:0s">
    <div class="out-section-header">
      <div class="out-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>Skill Score</h3>
    </div>
    <div class="score-layout">
      <div class="score-chart-wrap">
        <canvas id="skillChart" width="160" height="160"></canvas>
      </div>
      <div class="score-details">
        <div class="score-number">${data.score}%</div>
        <div class="score-label">Match with ${escHtml(role || 'role')}</div>
        <div class="confidence-row">
          <span>Confidence</span>
          <div class="conf-bar">
            <div class="conf-fill" id="confFill" style="width:0%"></div>
          </div>
          <span id="confNum">${data.confidence || 0}%</span>
        </div>
      </div>
    </div>
  </div>`;
}

/* ---- AI Insights Card ---- */
function buildInsightsCard(feedback) {
  const items = feedback.map(f => `
    <div class="insight-item">
      <div class="insight-bullet">
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none">
          <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <span>${escHtml(f)}</span>
    </div>
  `).join('');

  return `
  <div class="out-section" style="animation-delay:0.07s">
    <div class="out-section-header">
      <div class="out-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>AI Insights</h3>
    </div>
    ${items}
  </div>`;
}

/* ---- Roadmap Card ---- */
function buildRoadmapCard(path) {
  const items = path.map(item => `
    <div class="roadmap-item">
      <div class="roadmap-step">${item.step}</div>
      <span class="roadmap-skill">${escHtml(item.skill)}</span>
      <span class="priority-badge priority-${item.priority.toLowerCase()}">${item.priority}</span>
    </div>
  `).join('');

  return `
  <div class="out-section" style="animation-delay:0.14s">
    <div class="out-section-header">
      <div class="out-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>Learning Roadmap</h3>
    </div>
    <div class="roadmap-list">${items}</div>
  </div>`;
}

/* ---- Timeline Card ---- */
function buildTimelineCard(timeline) {
  const rows = timeline.map(t => `
    <div class="timeline-row">
      <div class="timeline-dot">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
          <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="timeline-content">
        <div class="timeline-month">${escHtml(t.month)}</div>
        <div class="timeline-skills">${t.skills.map(s => escHtml(s)).join(', ')}</div>
      </div>
    </div>
  `).join('');

  return `
  <div class="out-section" style="animation-delay:0.21s">
    <div class="out-section-header">
      <div class="out-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="1.5"/>
          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="1.5"/>
        </svg>
      </div>
      <h3>Monthly Timeline</h3>
    </div>
    <div class="timeline">${rows}</div>
  </div>`;
}

/* ---- Courses Section ---- */
function buildCoursesSection(courses) {
  let html = `
  <div class="out-section" style="animation-delay:0.28s">
    <div class="out-section-header">
      <div class="out-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>Course Recommendations</h3>
    </div>`;

  for (const skill in courses) {
    html += `<div class="courses-skill-block">
      <div class="courses-skill-title">${escHtml(skill)}</div>`;

    const c = courses[skill];

    if (c.free && c.free.length) {
      html += `<div class="courses-header">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Free Courses
      </div>`;
      c.free.forEach(x => {
        html += `<a href="${escHtml(x.link)}" target="_blank" rel="noopener" class="course-link">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="flex-1">${escHtml(x.title)}</span>
          <span class="course-free-tag">FREE</span>
        </a>`;
      });
    }

    if (c.paid && c.paid.length) {
      html += `<div class="courses-header">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Premium Courses
      </div>`;
      c.paid.forEach(x => {
        html += `<a href="${escHtml(x.link)}" target="_blank" rel="noopener" class="course-link">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="flex-1">${escHtml(x.title)}</span>
          <span class="course-paid-tag">PAID</span>
        </a>`;
      });
    }

    html += `</div>`;
  }

  html += `</div>`;
  return html;
}

/* ---- Loading & Error ---- */
function buildLoadingHTML() {
  return `
  <div class="loading-card">
    <div class="spin-ring" style="width:36px;height:36px;border-width:3px;border-color:var(--border-strong);border-top-color:var(--brown);"></div>
    <p id="dashLoadingText">Analyzing your skills...</p>
    <div class="loading-bar-wrap">
      <div class="loading-bar-fill" id="dashLoadingBar"></div>
    </div>
  </div>`;
}

function buildErrorHTML(msg) {
  return `
  <div class="out-section" style="border-color:rgba(248,113,113,0.3);">
    <div class="out-section-header">
      <div class="out-icon" style="background:rgba(248,113,113,0.1);color:#ef4444;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>Something went wrong</h3>
    </div>
    <p style="font-family:'Inter',sans-serif;font-size:14px;color:var(--text-2);">${escHtml(msg || 'Could not connect to the server. Please try again.')}</p>
  </div>`;
}

/* ============================================================
   CHART.JS — DOUGHNUT (luxury brown palette)
   ============================================================ */
function renderDoughnut(score) {
  const canvas = document.getElementById('skillChart');
  if (!canvas || !window.Chart) return;
  if (canvas._chartInstance) canvas._chartInstance.destroy();

  const ctx  = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 160, 0);
  grad.addColorStop(0, '#C4956A');
  grad.addColorStop(1, '#8B6F47');

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const emptyColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(139,111,71,0.08)';

  canvas._chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Matched', 'Gap'],
      datasets: [{
        data: [score, 100 - score],
        backgroundColor: [grad, emptyColor],
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: false,
      cutout: '78%',
      animation: { animateRotate: true, duration: 1400, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? 'rgba(28,21,16,0.95)' : 'rgba(30,20,10,0.9)',
          titleFont: { family: 'Playfair Display, serif', size: 13, weight: '600' },
          bodyFont:  { family: 'Inter, sans-serif', size: 12 },
          borderColor: 'rgba(139,111,71,0.2)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 10
        }
      }
    }
  });
}

function animateConfBar(confidence) {
  const fill = document.getElementById('confFill');
  if (!fill) return;
  requestAnimationFrame(() => { fill.style.width = (confidence || 0) + '%'; });
}

/* ============================================================
   UTILITIES
   ============================================================ */
function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  const textEl    = btn.querySelector('.btn-text');
  const loadingEl = btn.querySelector('.btn-loading');
  if (!textEl || !loadingEl) return;
  btn.disabled = isLoading;
  textEl.style.display    = isLoading ? 'none' : 'flex';
  loadingEl.style.display = isLoading ? 'flex' : 'none';
}

function shakeEl(el) {
  if (!el) return;
  el.style.animation = 'shake 0.4s ease';
  el.style.borderColor = 'rgba(248,113,113,0.5)';
  setTimeout(() => {
    el.style.animation = '';
    el.style.borderColor = '';
  }, 450);
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============================================================
   CUSTOM ROLE PICKER  (fixed-position dropdown)
   ============================================================ */
(function initRolePicker() {
  const trigger     = document.getElementById('roleTrigger');
  const panel       = document.getElementById('roleDropdownPanel');
  const triggerIcon = document.getElementById('roleTriggerIcon');
  const triggerText = document.getElementById('roleTriggerText');
  const hiddenSel   = document.getElementById('role');
  if (!trigger || !panel || !hiddenSel) return;

  const ROLE_META = {
    'Data Scientist':         { emoji: '🔬', tag: 'Analytics & AI' },
    'Web Developer':          { emoji: '🌐', tag: 'Frontend & Backend' },
    'AI Engineer':            { emoji: '🤖', tag: 'Machine Learning & AI' },
    'Cybersecurity Engineer': { emoji: '🔒', tag: 'Security & Networking' },
    'Data Analyst':           { emoji: '📊', tag: 'Data & Visualization' },
    'DevOps Engineer':        { emoji: '⚙️', tag: 'Infrastructure & CI/CD' },
    'Software Engineer':      { emoji: '💻', tag: 'Algorithms & Systems' },
    'UI/UX Designer':         { emoji: '🎨', tag: 'Design & Prototyping' },
  };

  // Populate icons and tags
  panel.querySelectorAll('.role-dropdown-item').forEach(item => {
    const val  = item.dataset.value;
    const meta = ROLE_META[val] || { emoji: '💼', tag: 'Tech Role' };
    item.querySelector('.rdi-icon').textContent = meta.emoji;
    item.querySelector('.rdi-tag').textContent  = meta.tag;
  });

  // Select first role by default
  const firstItem = panel.querySelector('.role-dropdown-item');
  if (firstItem) selectRole(firstItem);

  // Position panel below (or above if near bottom) trigger using fixed coords
  function positionPanel() {
    const rect       = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    // Cap at 200px max, never more than available space below
    const maxH = Math.min(200, Math.max(spaceBelow, 120));

    panel.style.top       = (rect.bottom + 4) + 'px';
    panel.style.bottom    = 'auto';
    panel.style.left      = rect.left + 'px';
    panel.style.width     = rect.width + 'px';
    panel.style.maxHeight = maxH + 'px';
  }

  function openPanel() {
    positionPanel();
    panel.classList.add('open');
    trigger.classList.add('open');
  }

  function closePanel() {
    panel.classList.remove('open');
    trigger.classList.remove('open');
  }

  function selectRole(item) {
    panel.querySelectorAll('.role-dropdown-item').forEach(i => i.classList.remove('selected'));
    item.classList.add('selected');
    const val  = item.dataset.value;
    const meta = ROLE_META[val] || { emoji: '💼', tag: 'Tech Role' };
    triggerIcon.textContent = meta.emoji;
    triggerText.textContent = val;
    hiddenSel.value = val;
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.contains('open') ? closePanel() : openPanel();
  });

  panel.querySelectorAll('.role-dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      selectRole(item);
      closePanel();
    });
  });

  document.addEventListener('click', (e) => {
    if (!trigger.contains(e.target) && !panel.contains(e.target)) {
      closePanel();
    }
  });

  // Reposition on scroll/resize
  window.addEventListener('scroll', () => { if (panel.classList.contains('open')) positionPanel(); }, { passive: true });
  window.addEventListener('resize', () => { if (panel.classList.contains('open')) positionPanel(); }, { passive: true });
})();

/* ============================================================
   INJECT KEYFRAMES
   ============================================================ */
(function () {
  if (document.getElementById('ss-keyframes')) return;
  const s = document.createElement('style');
  s.id = 'ss-keyframes';
  s.textContent = `
    @keyframes shake {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-6px)}
      40%{transform:translateX(6px)}
      60%{transform:translateX(-4px)}
      80%{transform:translateX(4px)}
    }
  `;
  document.head.appendChild(s);
})();
