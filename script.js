// =============================
// DATA STRUCTURES
// =============================
class Student {
  constructor(id, name, email, dept, sem, gpa) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.dept = dept;
    this.sem = sem;
    this.gpa = gpa;
    this.skills = []; // Array of Skill objects
  }
  getTalentScore() {
    if (!this.skills.length) return 0;
    return this.skills.reduce((sum, s) => sum + s.getTalentScore(), 0);
  }
  getAverageTalentScore() {
    if (!this.skills.length) return 0;
    return Math.round(this.getTalentScore() / this.skills.length);
  }
}

class Skill {
  constructor(id, name, proficiency, interest, demand, category) {
    this.id = id;
    this.name = name;
    this.proficiency = parseInt(proficiency);
    this.interest = parseInt(interest);
    this.demand = parseInt(demand);
    this.category = category || 'Other';
  }
  // Talent Score = Proficiency + Interest + Demand
  getTalentScore() {
    return this.proficiency + this.interest + this.demand;
  }
}

// =============================
// CAREER MAPPING (DSA)
// =============================
const CAREER_MAP = {
  "Data Analyst":       { required: ["Python","SQL","Statistics","Excel"], icon: "📊", color: "cyan" },
  "Data Scientist":     { required: ["Python","Machine Learning","Statistics","Data Visualization"], icon: "🤖", color: "purple" },
  "Software Engineer":  { required: ["Java","DSA","OOP","Problem Solving"], icon: "💻", color: "green" },
  "Frontend Developer": { required: ["HTML","CSS","JavaScript","React"], icon: "🎨", color: "amber" },
  "UX Designer":        { required: ["UI/UX","Figma","Prototyping","User Research"], icon: "🖌️", color: "pink" },
  "ML Engineer":        { required: ["Python","Machine Learning","TensorFlow","Statistics"], icon: "🧠", color: "purple" },
  "Backend Developer":  { required: ["Java","Node.js","Databases","REST API"], icon: "⚙️", color: "green" },
  "Cloud Engineer":     { required: ["AWS","Docker","Kubernetes","Linux"], icon: "☁️", color: "cyan" },
};

const ROADMAP_DATA = {
  "Data Analyst":       { next: ["Power BI","Tableau","Advanced SQL","Python Pandas"], future: "Data Scientist", level: "Junior Data Analyst" },
  "Data Scientist":     { next: ["Deep Learning","MLOps","Spark","Feature Engineering"], future: "ML Engineer / AI Researcher", level: "Data Scientist" },
  "Software Engineer":  { next: ["System Design","Microservices","Cloud AWS","CI/CD"], future: "Senior Software Engineer", level: "Software Engineer" },
  "Frontend Developer": { next: ["TypeScript","Next.js","GraphQL","Testing"], future: "Full-Stack Developer", level: "Frontend Developer" },
  "UX Designer":        { next: ["Motion Design","Design Systems","Accessibility","Usability Testing"], future: "Product Designer", level: "UX Designer" },
  "ML Engineer":        { next: ["MLOps","Model Deployment","Distributed Training","RL"], future: "AI Research Scientist", level: "ML Engineer" },
  "Backend Developer":  { next: ["System Design","Distributed Systems","Kafka","Redis"], future: "Principal Engineer", level: "Backend Developer" },
  "Cloud Engineer":     { next: ["Terraform","Security","Serverless","Service Mesh"], future: "Cloud Architect", level: "Cloud Engineer" },
};

// =============================
// MARKET DEMAND LOOKUP
// Demand reflects real job-market value, not the student's own opinion,
// so it is looked up automatically rather than self-reported.
// =============================
const SKILL_DEMAND_MAP = {
  "python":10, "machine learning":10, "javascript":10, "react":10, "dsa":10,
  "statistics":9, "sql":9, "java":9, "tensorflow":9, "ui/ux":9, "figma":9,
  "problem solving":9, "node.js":9, "databases":9, "rest api":8, "aws":9,
  "docker":9, "kubernetes":9,
  "oop":8, "html":8, "css":8, "data visualization":8, "prototyping":8,
  "excel":7, "linux":7, "user research":7,
  "soft skills":6, "communication":6, "version control":6,
};
const DEFAULT_SKILL_DEMAND = 6; // fallback for skills not in the lookup table

function getSkillDemand(name) {
  const key = (name || '').trim().toLowerCase();
  return SKILL_DEMAND_MAP[key] !== undefined ? SKILL_DEMAND_MAP[key] : DEFAULT_SKILL_DEMAND;
}

// =============================
// PROFICIENCY / INTEREST LABELS
// Students pick a simple label instead of guessing a 1-10 number;
// each label maps to a fixed score behind the scenes.
// =============================
const PROFICIENCY_LEVELS = { beginner: 3, intermediate: 6, expert: 9 };
const INTEREST_LEVELS = { low: 3, medium: 6, high: 9 };

function levelToScore(map, level) {
  return map[(level || '').toLowerCase()] ?? Math.round((Object.values(map)[Object.values(map).length-1])/2);
}

// Reverse-map a stored numeric score back to the closest label (for editing existing skills)
function scoreToLevel(map, score) {
  let closest = Object.keys(map)[0];
  let bestDiff = Infinity;
  for (const [label, val] of Object.entries(map)) {
    const diff = Math.abs(val - score);
    if (diff < bestDiff) { bestDiff = diff; closest = label; }
  }
  return closest;
}

// =============================
// GLOBAL STATE
// =============================
let students = [];
let nextStudentId = 1;
let nextSkillId = 1;
let currentPage = 'dashboard';

// =============================
// PERSISTENCE (localStorage)
// =============================
const STORAGE_KEY = 'talentgenome_data_v1';

function saveToStorage() {
  try {
    const data = {
      nextStudentId, nextSkillId,
      students: students.map(s => ({
        id: s.id, name: s.name, email: s.email, dept: s.dept, sem: s.sem, gpa: s.gpa,
        skills: s.skills.map(sk => ({
          id: sk.id, name: sk.name, proficiency: sk.proficiency, interest: sk.interest,
          demand: sk.demand, category: sk.category
        }))
      }))
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Could not save data locally:', e);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.students)) return false;

    students = data.students.map(sd => {
      const s = new Student(sd.id, sd.name, sd.email, sd.dept, sd.sem, sd.gpa);
      s.skills = (sd.skills || []).map(sk => new Skill(sk.id, sk.name, sk.proficiency, sk.interest, sk.demand, sk.category));
      return s;
    });
    nextStudentId = data.nextStudentId || (Math.max(0, ...students.map(s=>s.id)) + 1);
    nextSkillId = data.nextSkillId || (Math.max(0, ...students.flatMap(s=>s.skills.map(sk=>sk.id))) + 1);
    return true;
  } catch (e) {
    console.warn('Could not load saved data:', e);
    return false;
  }
}

function resetToSampleData() {
  if (!confirm('This will erase your current data and restore the original sample dataset. Continue?')) return;
  localStorage.removeItem(STORAGE_KEY);
  students = [];
  nextStudentId = 1;
  nextSkillId = 1;
  initSampleData();
  saveToStorage();
  showPage(currentPage);
  showNotification('Sample data restored', 'success');
}

// Avatar colors
const avatarColors = ['#6366f1','#22d3ee','#10b981','#f59e0b','#ef4444','#a855f7','#ec4899','#0ea5e9'];

function getAvatarColor(id) { return avatarColors[id % avatarColors.length]; }

function getInitials(name) {
  return name.split(' ').map(n=>n[0]).join('').toUpperCase().substring(0,2);
}

// =============================
// SAMPLE DATASET
// =============================
function initSampleData() {
  const sampleStudents = [
    { name: "Ali Hassan",     email: "ali@univ.edu",    dept: "CS",  sem: "6th", gpa: 3.8 },
    { name: "Sara Khan",      email: "sara@univ.edu",   dept: "CS",  sem: "5th", gpa: 3.7 },
    { name: "Ahmed Raza",     email: "ahmed@univ.edu",  dept: "SE",  sem: "7th", gpa: 3.5 },
    { name: "Zara Malik",     email: "zara@univ.edu",   dept: "IT",  sem: "4th", gpa: 3.6 },
    { name: "Usman Ali",      email: "usman@univ.edu",  dept: "CS",  sem: "8th", gpa: 3.9 },
    { name: "Fatima Sheikh",  email: "fatima@univ.edu", dept: "DS",  sem: "5th", gpa: 3.4 },
  ];

  const skillSets = [
    [ // Ali - Data Scientist path
      { name:"Python",      p:9, i:9, d:10, cat:"Programming" },
      { name:"Machine Learning", p:8, i:9, d:10, cat:"Data Science" },
      { name:"Statistics",  p:7, i:8, d:9,  cat:"Data Science" },
      { name:"SQL",         p:8, i:7, d:9,  cat:"Database" },
    ],
    [ // Sara - Data Analyst path
      { name:"Python",      p:8, i:9, d:10, cat:"Programming" },
      { name:"SQL",         p:9, i:8, d:9,  cat:"Database" },
      { name:"Statistics",  p:7, i:7, d:9,  cat:"Data Science" },
      { name:"Excel",       p:8, i:6, d:7,  cat:"Other" },
    ],
    [ // Ahmed - Software Engineer
      { name:"Java",        p:9, i:9, d:9,  cat:"Programming" },
      { name:"DSA",         p:8, i:9, d:10, cat:"Programming" },
      { name:"OOP",         p:9, i:8, d:8,  cat:"Programming" },
      { name:"Problem Solving", p:8, i:9, d:9, cat:"Soft Skills" },
    ],
    [ // Zara - Frontend Developer
      { name:"HTML",        p:9, i:9, d:8,  cat:"Programming" },
      { name:"CSS",         p:8, i:9, d:8,  cat:"Programming" },
      { name:"JavaScript",  p:8, i:8, d:10, cat:"Programming" },
      { name:"React",       p:7, i:9, d:10, cat:"Programming" },
    ],
    [ // Usman - ML Engineer
      { name:"Python",      p:9, i:10, d:10, cat:"Programming" },
      { name:"Machine Learning", p:9, i:10, d:10, cat:"Data Science" },
      { name:"TensorFlow",  p:8, i:9, d:9,  cat:"Data Science" },
      { name:"Statistics",  p:8, i:8, d:9,  cat:"Data Science" },
      { name:"Data Visualization", p:7, i:8, d:8, cat:"Data Science" },
    ],
    [ // Fatima - UX Designer
      { name:"UI/UX",       p:9, i:10, d:9, cat:"Design" },
      { name:"Figma",       p:9, i:10, d:9, cat:"Design" },
      { name:"Prototyping", p:8, i:9, d:8,  cat:"Design" },
    ],
  ];

  sampleStudents.forEach((sd, i) => {
    const s = new Student(nextStudentId++, sd.name, sd.email, sd.dept, sd.sem, sd.gpa);
    skillSets[i].forEach(sk => {
      s.skills.push(new Skill(nextSkillId++, sk.name, sk.p, sk.i, sk.d, sk.cat));
    });
    students.push(s);
  });
}

// =============================
// SEARCHING ALGORITHMS
// =============================

// Linear Search - O(n)
function linearSearch(arr, key, field) {
  const steps = [];
  let result = null;
  steps.push(`<span class="info">Linear Search for "${key}" in ${arr.length} items</span>`);
  steps.push(`<span class="info">Time Complexity: O(n) | Scanning sequentially...</span>`);

  for (let i = 0; i < arr.length; i++) {
    const val = arr[i][field] || '';
    steps.push(`<span class="step">Step ${i+1}:</span> Checking index [${i}] → "${val}"`);
    if (val.toLowerCase() === key.toLowerCase()) {
      steps.push(`<span class="found">✔ Found at index [${i}] after ${i+1} comparison(s)</span>`);
      result = { item: arr[i], index: i, steps };
      return result;
    }
  }
  steps.push(`<span class="notfound">✘ Not found after ${arr.length} comparisons</span>`);
  return { item: null, index: -1, steps };
}

// Binary Search - O(log n) — requires sorted array
function binarySearch(arr, key, field) {
  const sorted = [...arr].sort((a,b) => (a[field]||'').localeCompare(b[field]||''));
  const steps = [];
  steps.push(`<span class="info">Binary Search for "${key}" | Array sorted alphabetically</span>`);
  steps.push(`<span class="info">Time Complexity: O(log n) | ${arr.length} items → max ~${Math.ceil(Math.log2(arr.length+1))} steps</span>`);

  let low = 0, high = sorted.length - 1;
  let iteration = 0;

  while (low <= high) {
    iteration++;
    const mid = Math.floor((low + high) / 2);
    const midVal = sorted[mid][field] || '';
    steps.push(`<span class="step">Iter ${iteration}:</span> low=${low}, mid=${mid}, high=${high} → "${midVal}"`);

    if (midVal.toLowerCase() === key.toLowerCase()) {
      steps.push(`<span class="found">✔ Found "${midVal}" at sorted index [${mid}] in ${iteration} iteration(s)</span>`);
      return { item: sorted[mid], index: mid, steps };
    } else if (midVal.toLowerCase() < key.toLowerCase()) {
      steps.push(`<span class="warn">"${midVal}" < "${key}" → search right half</span>`);
      low = mid + 1;
    } else {
      steps.push(`<span class="warn">"${midVal}" > "${key}" → search left half</span>`);
      high = mid - 1;
    }
  }
  steps.push(`<span class="notfound">✘ Not found after ${iteration} iteration(s)</span>`);
  return { item: null, index: -1, steps };
}

// =============================
// SORTING ALGORITHMS
// =============================

// Merge Sort - O(n log n)
function mergeSort(arr, key) {
  const log = [];
  const sorted = _mergeSort([...arr], key, log);
  return { sorted, log };
}

function _mergeSort(arr, key, log) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = _mergeSort(arr.slice(0, mid), key, log);
  const right = _mergeSort(arr.slice(mid), key, log);
  return _merge(left, right, key, log);
}

function _merge(left, right, key, log) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    const lv = getKeyValue(left[i], key);
    const rv = getKeyValue(right[j], key);
    if (lv >= rv) { result.push(left[i++]); }
    else { result.push(right[j++]); }
  }
  const merged = result.concat(left.slice(i)).concat(right.slice(j));
  if (merged.length <= 6) {
    log.push(`<span class="step">Merge:</span> [${merged.map(x=>getKeyValue(x,key)).join(', ')}]`);
  }
  return merged;
}

// Quick Sort - O(n log n) avg
function quickSort(arr, key) {
  const log = [];
  log.push(`<span class="info">Quick Sort | Pivot = last element strategy</span>`);
  const sorted = _quickSort([...arr], key, 0, arr.length-1, log);
  return { sorted, log };
}

function _quickSort(arr, key, low, high, log) {
  if (low < high) {
    const pivot = getKeyValue(arr[high], key);
    log.push(`<span class="step">Partition [${low}..${high}]</span> pivot=${pivot}`);
    const pi = _partition(arr, key, low, high);
    _quickSort(arr, key, low, pi - 1, log);
    _quickSort(arr, key, pi + 1, high, log);
  }
  return arr;
}

function _partition(arr, key, low, high) {
  const pivot = getKeyValue(arr[high], key);
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (getKeyValue(arr[j], key) >= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i+1], arr[high]] = [arr[high], arr[i+1]];
  return i + 1;
}

function getKeyValue(item, key) {
  if (key === 'talentScore') return item.skill ? item.skill.getTalentScore() : 0;
  if (key === 'demand') return item.skill ? item.skill.demand : 0;
  if (key === 'proficiency') return item.skill ? item.skill.proficiency : 0;
  return 0;
}

// =============================
// CAREER MATCHING
// =============================
function getCareerMatch(studentSkills, careerName) {
  const career = CAREER_MAP[careerName];
  if (!career) return 0;
  const studentSkillNames = studentSkills.map(s => s.name.toLowerCase());
  let matches = 0;
  career.required.forEach(req => {
    if (studentSkillNames.includes(req.toLowerCase())) matches++;
  });
  return Math.round((matches / career.required.length) * 100);
}

function getTopCareer(student) {
  let best = { career: 'N/A', pct: 0 };
  Object.keys(CAREER_MAP).forEach(c => {
    const pct = getCareerMatch(student.skills, c);
    if (pct > best.pct) best = { career: c, pct };
  });
  return best;
}

function getMissingSkills(studentSkills, careerName) {
  const career = CAREER_MAP[careerName];
  if (!career) return [];
  const studentSkillNames = studentSkills.map(s => s.name.toLowerCase());
  return career.required.filter(req => !studentSkillNames.includes(req.toLowerCase()));
}

// =============================
// PAGE NAVIGATION
// =============================
const pageTitles = {
  dashboard: ['Dashboard', 'Overview of talent intelligence data'],
  students:  ['Students', 'Manage student profiles'],
  skills:    ['Skills', 'Manage student skills'],
  search:    ['Search & Sort', 'Linear/Binary Search · Merge/Quick Sort'],
  rankings:  ['Rankings', 'Talent score leaderboard'],
  careers:   ['Career Recommendations', 'AI-powered career path matching'],
  gapanalysis: ['Skill Gap Analysis', 'Identify missing skills for target careers'],
  roadmap:   ['Growth Roadmap', 'Personalized learning path generator'],
  docs:      ['Project Documentation', 'Abstract · DSA Concepts · Viva Q&A'],
};

// =============================
// MOBILE SIDEBAR DRAWER
// =============================
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}

function showPage(page, preselectStudentId) {
  closeSidebar();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').includes(`'${page}'`)) {
      n.classList.add('active');
    }
  });
  currentPage = page;
  const t = pageTitles[page] || [page, ''];
  document.getElementById('topbar-title').textContent = t[0];
  document.getElementById('topbar-sub').textContent = t[1];

  if (page === 'dashboard') renderDashboard();
  if (page === 'students') renderStudentsTable();
  if (page === 'skills') renderSkillsPage();
  if (page === 'rankings') renderRankings();
  if (page === 'careers') populateCareerDropdown();
  if (page === 'gapanalysis') populateGapDropdowns();
  if (page === 'roadmap') populateRoadmapDropdown();
  if (page === 'docs') renderDocs();

  // Optional: carry a student selection forward when arriving from a
  // quick-action link (e.g. "View Gap Analysis" from a profile modal).
  if (preselectStudentId) {
    if (page === 'careers') {
      document.getElementById('career-student-select').value = preselectStudentId;
      renderCareers();
    }
    if (page === 'gapanalysis') {
      document.getElementById('gap-student-select').value = preselectStudentId;
      renderGapAnalysis();
    }
    if (page === 'roadmap') {
      document.getElementById('roadmap-student-select').value = preselectStudentId;
      renderRoadmap();
    }
  }
}

// =============================
// DASHBOARD
// =============================
function renderDashboard() {
  const totalStudents = students.length;
  const allSkills = students.flatMap(s => s.skills);
  const totalSkills = allSkills.length;

  let topSkill = 'N/A';
  if (allSkills.length) {
    const freq = {};
    allSkills.forEach(s => { freq[s.name] = (freq[s.name]||0)+1; });
    topSkill = Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0];
  }

  const careerCounts = {};
  students.forEach(s => {
    const top = getTopCareer(s);
    if (top.career !== 'N/A') careerCounts[top.career] = (careerCounts[top.career]||0)+1;
  });
  const topCareer = Object.keys(careerCounts).sort((a,b)=>careerCounts[b]-careerCounts[a])[0] || 'N/A';

  document.getElementById('stat-grid').innerHTML = `
    <div class="stat-card purple">
      <div class="stat-icon purple"><i class="fas fa-users"></i></div>
      <div class="stat-value">${totalStudents}</div>
      <div class="stat-label">Total Students</div>
      <div class="stat-sub">Registered profiles</div>
    </div>
    <div class="stat-card cyan">
      <div class="stat-icon cyan"><i class="fas fa-brain"></i></div>
      <div class="stat-value">${totalSkills}</div>
      <div class="stat-label">Total Skills</div>
      <div class="stat-sub">Across all students</div>
    </div>
    <div class="stat-card green">
      <div class="stat-icon green"><i class="fas fa-fire-alt"></i></div>
      <div class="stat-value" style="font-size:18px">${topSkill}</div>
      <div class="stat-label">Top Skill</div>
      <div class="stat-sub">Most common skill</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-icon amber"><i class="fas fa-compass"></i></div>
      <div class="stat-value" style="font-size:16px">${topCareer}</div>
      <div class="stat-label">Top Career</div>
      <div class="stat-sub">Most recommended</div>
    </div>
  `;

  // Leaderboard
  const ranked = [...students].sort((a,b) => b.getAverageTalentScore()-a.getAverageTalentScore()).slice(0,5);
  const medals = ['🥇','🥈','🥉','4️⃣','5️⃣'];
  document.getElementById('dashboard-leaderboard').innerHTML = ranked.length ? ranked.map((s,i) => `
    <div class="rank-row">
      <div style="font-size:18px">${medals[i]}</div>
      <div class="avatar" style="background:${getAvatarColor(s.id)}">${getInitials(s.name)}</div>
      <div>
        <div style="font-weight:500;color:var(--text-primary);font-size:13.5px">${s.name}</div>
        <div style="font-size:11px;color:var(--text-dim)">${s.dept} · ${s.skills.length} skills</div>
      </div>
      <div class="rank-score">${s.getAverageTalentScore()}</div>
    </div>
  `).join('') : '<div class="empty-state"><p>No students yet</p></div>';

  // Top skills by demand
  const skillDemand = {};
  allSkills.forEach(s => {
    if (!skillDemand[s.name] || skillDemand[s.name] < s.demand) skillDemand[s.name] = s.demand;
  });
  const topSkills = Object.keys(skillDemand).sort((a,b)=>skillDemand[b]-skillDemand[a]).slice(0,6);
  const demandColors = ['#6366f1','#22d3ee','#10b981','#f59e0b','#ef4444','#a855f7'];
  document.getElementById('dashboard-topskills').innerHTML = topSkills.length ? topSkills.map((sk,i) => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span style="font-size:13px;color:var(--text-secondary)">${sk}</span>
        <span style="font-size:12px;font-weight:600;color:var(--text-primary)">${skillDemand[sk]}/10</span>
      </div>
      <div class="score-bar"><div class="score-fill" style="width:${skillDemand[sk]*10}%;background:${demandColors[i%demandColors.length]}"></div></div>
    </div>
  `).join('') : '<div class="empty-state"><p>No skills yet</p></div>';

  // Career dist
  const careerKeys = Object.keys(careerCounts).sort((a,b)=>careerCounts[b]-careerCounts[a]);
  document.getElementById('dashboard-careers').innerHTML = careerKeys.length ? `
    <div style="display:flex;flex-wrap:wrap;gap:10px">
      ${careerKeys.map(c => {
        const pct = Math.round(careerCounts[c]/totalStudents*100);
        return `
        <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px 18px;min-width:160px;flex:1">
          <div style="font-size:22px;margin-bottom:4px">${CAREER_MAP[c]?.icon||'💼'}</div>
          <div style="font-weight:600;font-size:13.5px;color:var(--text-primary)">${c}</div>
          <div style="font-size:12px;color:var(--text-secondary)">${careerCounts[c]} student${careerCounts[c]>1?'s':''} · ${pct}%</div>
        </div>
      `}).join('')}
    </div>
  ` : '<div class="empty-state"><p>No career data yet</p></div>';
}

// =============================
// STUDENTS TABLE
// =============================
function renderStudentsTable() {
  const filter = (document.getElementById('student-search-filter')?.value||'').toLowerCase();
  const filtered = filter ? students.filter(s=>s.name.toLowerCase().includes(filter)) : students;
  const tbody = document.getElementById('students-tbody');
  tbody.innerHTML = filtered.length ? filtered.map((s,i) => {
    const top = getTopCareer(s);
    const score = s.getAverageTalentScore();
    return `
      <tr>
        <td>${i+1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="avatar" style="background:${getAvatarColor(s.id)}">${getInitials(s.name)}</div>
            <div>
              <div class="primary-text">${s.name}</div>
              <div style="font-size:11px;color:var(--text-dim)">${s.email||''}</div>
            </div>
          </div>
        </td>
        <td>
          <div style="display:flex;flex-wrap:wrap;gap:3px">
            ${s.skills.slice(0,3).map(sk=>`<span class="badge badge-gray">${sk.name}</span>`).join('')}
            ${s.skills.length>3?`<span class="badge badge-gray">+${s.skills.length-3}</span>`:''}
          </div>
          ${!s.skills.length?'<span style="color:var(--text-dim);font-size:11px">No skills</span>':''}
        </td>
        <td>
          <div class="primary-text" style="font-family:var(--font-display)">${score}</div>
          <div class="score-bar" style="width:80px"><div class="score-fill" style="width:${Math.min(100,score/30*100)}%;background:var(--accent)"></div></div>
        </td>
        <td>${top.career!=='N/A'?`<span class="badge badge-cyan">${top.career}</span>`:'<span class="badge badge-gray">N/A</span>'}</td>
        <td>
          <div style="display:flex;gap:5px">
            <button class="btn btn-secondary btn-sm" onclick="viewProfile(${s.id})" title="View"><i class="fas fa-eye"></i></button>
            <button class="btn btn-secondary btn-sm" onclick="editStudent(${s.id})" title="Edit"><i class="fas fa-edit"></i></button>
            <button class="btn btn-secondary btn-sm" onclick="openAddSkillForStudent(${s.id})" title="Add Skill"><i class="fas fa-plus"></i></button>
            <button class="btn btn-danger btn-sm" onclick="deleteStudent(${s.id})" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('') : '<tr><td colspan="6"><div class="empty-state"><i class="fas fa-users"></i><p>No students found</p></div></td></tr>';
}

// =============================
// SKILLS TABLE
// =============================
function renderSkillsPage() {
  // Populate filter dropdown
  const sel = document.getElementById('skill-student-filter');
  const currentVal = sel?.value||'';
  if (sel) {
    sel.innerHTML = '<option value="">All Students</option>' +
      students.map(s=>`<option value="${s.id}" ${s.id==currentVal?'selected':''}>${s.name}</option>`).join('');
  }
  const filterSid = parseInt(sel?.value||'0')||0;
  const rows = [];
  students.forEach(s => {
    if (filterSid && s.id !== filterSid) return;
    s.skills.forEach(sk => rows.push({ student: s, skill: sk }));
  });

  const catColors = { Programming:'purple', 'Data Science':'cyan', Design:'amber', Database:'green', Cloud:'cyan', 'Soft Skills':'green', Other:'gray' };

  document.getElementById('skills-tbody').innerHTML = rows.length ? rows.map(({ student: s, skill: sk }) => {
    const color = catColors[sk.category]||'gray';
    return `
      <tr>
        <td><span class="primary-text">${s.name}</span></td>
        <td>
          <div style="display:flex;align-items:center;gap:7px">
            <span class="primary-text">${sk.name}</span>
            <span class="badge badge-${color}">${sk.category}</span>
          </div>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="primary-text">${sk.proficiency}/10</span>
            <div class="score-bar" style="width:60px"><div class="score-fill" style="width:${sk.proficiency*10}%;background:var(--accent)"></div></div>
          </div>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="primary-text">${sk.interest}/10</span>
            <div class="score-bar" style="width:60px"><div class="score-fill" style="width:${sk.interest*10}%;background:var(--cyan)"></div></div>
          </div>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="primary-text">${sk.demand}/10</span>
            <div class="score-bar" style="width:60px"><div class="score-fill" style="width:${sk.demand*10}%;background:var(--green)"></div></div>
          </div>
        </td>
        <td>
          <span class="primary-text" style="font-family:var(--font-display);font-size:16px">${sk.getTalentScore()}</span>
          <span style="font-size:11px;color:var(--text-dim)"> / 30</span>
        </td>
        <td>
          <div style="display:flex;gap:5px">
            <button class="btn btn-secondary btn-sm" onclick="editSkill(${s.id},${sk.id})" title="Edit"><i class="fas fa-edit"></i></button>
            <button class="btn btn-danger btn-sm" onclick="deleteSkill(${s.id},${sk.id})" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('') : '<tr><td colspan="7"><div class="empty-state"><i class="fas fa-brain"></i><p>No skills found</p></div></td></tr>';
}

// =============================
// SEARCH PAGE
// =============================
function switchSearchTab(tab) {
  document.getElementById('search-student-section').style.display = tab==='student'?'block':'none';
  document.getElementById('search-skill-section').style.display = tab==='skill'?'block':'none';
  document.querySelectorAll('.tabs .tab-pill').forEach((t,i) => {
    t.classList.toggle('active', (tab==='student'&&i===0)||(tab==='skill'&&i===1));
  });
}

// =============================
// DSA DEMONSTRATION MODE (Algorithm Insights)
// Hidden by default — only opened explicitly by the user.
// =============================
function openDsaModal(tab) {
  switchDsaTab(tab || 'search');
  document.getElementById('modal-dsa').classList.add('open');
}

function switchDsaTab(tab) {
  document.getElementById('dsa-search-section').style.display = tab==='search' ? 'block' : 'none';
  document.getElementById('dsa-sort-section').style.display = tab==='sort' ? 'block' : 'none';
  document.getElementById('dsa-tab-search').classList.toggle('active', tab==='search');
  document.getElementById('dsa-tab-sort').classList.toggle('active', tab==='sort');
}

// Normal-user search entry point — runs behind the scenes (Binary Search)
// and shows a plain result. Algorithm-specific traces are only run/shown
// from the DSA Demonstration modal.
function runSearch(type) {
  runBinarySearch(type);
}

function getActiveSearchType() {
  return document.getElementById('search-student-section').style.display !== 'none' ? 'student' : 'skill';
}

function runLinearSearch(type) {
  const key = type==='student'
    ? document.getElementById('search-student-input').value.trim()
    : document.getElementById('search-skill-input').value.trim();
  if (!key) { showNotification('Enter a search term', 'error'); return; }

  let arr = [];
  let field = '';
  if (type==='student') {
    arr = students.map(s=>({...s, displayName:s.name}));
    field = 'name';
  } else {
    students.forEach(s => s.skills.forEach(sk => arr.push({ ...sk, studentName: s.name, studentId: s.id })));
    field = 'name';
  }

  const result = linearSearch(arr, key, field);
  document.getElementById('search-trace').innerHTML = result.steps.join('<br>') +
    (result.item ? `<br><span class="found">→ Match: ${result.item.name || result.item.displayName}${result.item.studentName?' ('+result.item.studentName+')':''}</span>` : '');

  const matchName = result.item ? (result.item.name || result.item.displayName) : null;
  const matchId = result.item ? (type==='student' ? result.item.id : result.item.studentId) : null;
  document.getElementById('search-result-summary').innerHTML = matchName
    ? `<span class="found"><i class="fas fa-check-circle"></i> Found: ${matchName}${result.item.studentName?' ('+result.item.studentName+')':''}</span> <button class="btn-dsa-link" style="margin-left:8px" onclick="viewProfile(${matchId})"><i class="fas fa-eye"></i>View Profile</button>`
    : `<span class="notfound"><i class="fas fa-times-circle"></i> No match found for "${key}"</span>`;
}

function runBinarySearch(type) {
  const key = type==='student'
    ? document.getElementById('search-student-input').value.trim()
    : document.getElementById('search-skill-input').value.trim();
  if (!key) { showNotification('Enter a search term', 'error'); return; }

  let arr = [];
  let field = 'name';
  if (type==='student') {
    arr = students.map(s=>({name:s.name, id:s.id, dept:s.dept}));
  } else {
    students.forEach(s => s.skills.forEach(sk => arr.push({ name:sk.name, id:sk.id, studentName:s.name, studentId:s.id })));
  }

  const result = binarySearch(arr, key, field);
  document.getElementById('search-trace').innerHTML = result.steps.join('<br>') +
    (result.item ? `<br><span class="found">→ Match: ${result.item.name}${result.item.studentName?' ('+result.item.studentName+')':''}</span>` : '');

  const matchId = result.item ? (type==='student' ? result.item.id : result.item.studentId) : null;
  document.getElementById('search-result-summary').innerHTML = result.item
    ? `<span class="found"><i class="fas fa-check-circle"></i> Found: ${result.item.name}${result.item.studentName?' ('+result.item.studentName+')':''}</span> <button class="btn-dsa-link" style="margin-left:8px" onclick="viewProfile(${matchId})"><i class="fas fa-eye"></i>View Profile</button>`
    : `<span class="notfound"><i class="fas fa-times-circle"></i> No match found for "${key}"</span>`;
}

// Normal-user sort entry point — runs behind the scenes (Quick Sort)
// and shows the sorted results table. Algorithm-specific traces are
// only run/shown from the DSA Demonstration modal.
function runSortNormal() {
  runSort('quick');
}

function runSort(algorithm) {
  const key = document.getElementById('sort-by').value;
  const flatSkills = [];
  students.forEach(s => s.skills.forEach(sk => flatSkills.push({ student: s, skill: sk })));

  if (!flatSkills.length) { showNotification('No skills to sort', 'error'); return; }

  const t0 = performance.now();
  let result;
  if (algorithm==='merge') result = mergeSort(flatSkills, key);
  else result = quickSort(flatSkills, key);
  const t1 = performance.now();

  const keyLabels = { talentScore:'Talent Score', demand:'Market Demand', proficiency:'Proficiency' };

  document.getElementById('sort-trace').innerHTML =
    `<span class="info">${algorithm==='merge'?'Merge Sort':'Quick Sort'} by ${keyLabels[key]}</span><br>` +
    result.log.slice(0,15).join('<br>') +
    `<br><span class="found">✔ Sorted ${flatSkills.length} items in ${(t1-t0).toFixed(3)}ms</span>`;

  document.getElementById('sort-result-summary').innerHTML =
    `<span class="found"><i class="fas fa-check-circle"></i> Sorted ${flatSkills.length} items by ${keyLabels[key]} (${algorithm==='merge'?'Merge Sort':'Quick Sort'})</span>`;

  document.getElementById('sort-result-title').textContent = `${algorithm==='merge'?'Merge':'Quick'} Sort Results — by ${keyLabels[key]}`;
  document.getElementById('sort-results-card').style.display = 'block';

  const tbody = document.getElementById('sort-results-tbody');
  tbody.innerHTML = result.sorted.map((item, i) => `
    <tr>
      <td><span class="primary-text">${i+1}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="avatar" style="width:26px;height:26px;font-size:10px;background:${getAvatarColor(item.student.id)}">${getInitials(item.student.name)}</div>
          <span>${item.student.name}</span>
        </div>
      </td>
      <td><span class="primary-text">${item.skill.name}</span></td>
      <td>${item.skill.proficiency}</td>
      <td>${item.skill.demand}</td>
      <td><span class="primary-text" style="font-family:var(--font-display);font-size:15px">${item.skill.getTalentScore()}</span></td>
    </tr>
  `).join('');
}

// =============================
// RANKINGS
// =============================
function renderRankings() {
  const ranked = [...students].sort((a,b)=>b.getAverageTalentScore()-a.getAverageTalentScore());
  document.getElementById('ranking-count-badge').textContent = `${ranked.length} Students`;
  const medals = ['🥇','🥈','🥉'];
  const topColors = [{ border:'rgba(245,158,11,0.4)', bg:'rgba(245,158,11,0.06)' },{ border:'rgba(203,213,225,0.3)', bg:'rgba(203,213,225,0.04)' },{ border:'rgba(205,127,50,0.3)', bg:'rgba(205,127,50,0.04)' }];

  document.getElementById('rankings-list').innerHTML = ranked.length ? ranked.map((s,i) => {
    const score = s.getAverageTalentScore();
    const isTop3 = i < 3;
    const top = getTopCareer(s);
    return `
      <div class="rank-row" style="${isTop3?`background:${topColors[i].bg};border-radius:var(--radius-md);border:1px solid ${topColors[i].border};padding:12px 14px;margin-bottom:4px`:''}"">
        <div style="font-size:${isTop3?'22px':'14px'};width:28px;text-align:center">${isTop3?medals[i]:`<span style="color:var(--text-dim)">${i+1}</span>`}</div>
        <div class="avatar" style="background:${getAvatarColor(s.id)}">${getInitials(s.name)}</div>
        <div style="flex:1">
          <div style="font-weight:500;color:var(--text-primary)">${s.name}</div>
          <div style="font-size:11px;color:var(--text-dim)">${s.dept} · ${top.career}</div>
        </div>
        <div style="text-align:right">
          <div class="rank-score">${score}</div>
          <div style="font-size:10px;color:var(--text-dim)">${s.skills.length} skills</div>
        </div>
      </div>
    `;
  }).join('') : '<div class="empty-state"><i class="fas fa-trophy"></i><p>No students yet</p></div>';

  // Score distribution
  const scores = ranked.map(s=>s.getAverageTalentScore());
  const maxScore = Math.max(...scores, 1);
  document.getElementById('score-distribution').innerHTML = ranked.length ? `
    <div style="display:flex;align-items:flex-end;gap:6px;height:120px;padding-bottom:6px">
      ${ranked.map((s,i)=>{
        const h = Math.round((s.getAverageTalentScore()/maxScore)*100);
        const colors = ['var(--amber)','#94a3b8','#cd7f32'];
        const col = i<3?colors[i]:'var(--accent-dim)';
        return `
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
            <span style="font-size:9px;color:var(--text-dim)">${s.getAverageTalentScore()}</span>
            <div style="width:100%;height:${h}%;background:${col};border-radius:4px 4px 0 0;transition:height 0.5s;min-height:4px"></div>
            <span style="font-size:9px;color:var(--text-dim);writing-mode:vertical-rl;transform:rotate(180deg);max-height:60px;overflow:hidden">${s.name.split(' ')[0]}</span>
          </div>
        `;
      }).join('')}
    </div>
    <div style="margin-top:16px">
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary)">
        <span>Average Score: <strong style="color:var(--text-primary)">${Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)}</strong></span>
        <span>Top Score: <strong style="color:var(--amber)">${Math.max(...scores)}</strong></span>
      </div>
    </div>
  ` : '<div class="empty-state"><p>No data</p></div>';
}

// =============================
// CAREER RECOMMENDATIONS
// =============================
function populateCareerDropdown() {
  const sel = document.getElementById('career-student-select');
  sel.innerHTML = '<option value="">Select Student</option>' + students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
}

function renderCareers() {
  const sid = parseInt(document.getElementById('career-student-select').value)||0;
  const student = students.find(s=>s.id===sid);
  const area = document.getElementById('career-recommendations-area');
  if (!student) { area.innerHTML = '<div class="empty-state"><i class="fas fa-compass"></i><p>Select a student</p></div>'; return; }

  const matches = Object.keys(CAREER_MAP).map(c=>({ career:c, pct:getCareerMatch(student.skills, c), ...CAREER_MAP[c] }))
    .sort((a,b)=>b.pct-a.pct);

  const top = matches[0];
  const badgeCol = { purple:'badge-purple', cyan:'badge-cyan', green:'badge-green', amber:'badge-amber', pink:'badge-red' };

  area.innerHTML = `
    <div class="dna-header" style="margin-bottom:20px">
      <div>
        <div class="dna-greeting">Career Analysis for</div>
        <div class="dna-title">${student.name}</div>
        <div class="dna-sub">Best Match: ${top.icon} ${top.career} · ${top.pct}% compatibility</div>
      </div>
      <div style="font-size:50px">${top.icon}</div>
    </div>
    <div class="grid-3">
      ${matches.map(m => {
        const pctColor = m.pct >= 80 ? 'var(--green)' : m.pct >= 50 ? 'var(--amber)' : 'var(--red)';
        return `
          <div class="career-card ${m.pct===top.pct?'':''}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
              <span style="font-size:26px">${m.icon}</span>
              <span class="badge ${badgeCol[m.color]||'badge-gray'}">${m.pct}%</span>
            </div>
            <div style="font-weight:600;font-size:14px;color:var(--text-primary);margin-bottom:4px">${m.career}</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:8px">${m.required.join(' · ')}</div>
            <div class="career-match-bar">
              <div class="career-match-fill" style="width:${m.pct}%;background:${pctColor}"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// =============================
// GAP ANALYSIS
// =============================
function populateGapDropdowns() {
  const s = document.getElementById('gap-student-select');
  s.innerHTML = '<option value="">Select Student</option>' + students.map(st=>`<option value="${st.id}">${st.name}</option>`).join('');
}

function renderGapAnalysis() {
  const sid = parseInt(document.getElementById('gap-student-select').value)||0;
  const career = document.getElementById('gap-career-select').value;
  const area = document.getElementById('gap-analysis-area');
  if (!sid || !career) {
    const msg = sid ? 'Now pick a target career to compare against' : 'Select a student and target career to see skill gaps';
    area.innerHTML = `<div class="empty-state"><i class="fas fa-chart-radar"></i><p>${msg}</p></div>`;
    return;
  }

  const student = students.find(s=>s.id===sid);
  if (!student) return;

  const careerData = CAREER_MAP[career];
  const studentSkillNames = student.skills.map(s=>s.name.toLowerCase());
  const missing = getMissingSkills(student.skills, career);
  const matched = careerData.required.filter(r=>studentSkillNames.includes(r.toLowerCase()));
  const pct = getCareerMatch(student.skills, career);
  const pctColor = pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)';

  area.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">${careerData.icon} ${career} — Skill Gap Report</div>
          <span class="badge ${pct>=80?'badge-green':pct>=50?'badge-amber':'badge-red'}">${pct}% match</span>
        </div>
        <div class="card-body">
          <div style="margin-bottom:14px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">MATCH SCORE</div>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="score-bar" style="height:8px;flex:1"><div class="score-fill" style="width:${pct}%;background:${pctColor};height:8px"></div></div>
              <span style="font-family:var(--font-display);font-size:18px;font-weight:700;color:${pctColor}">${pct}%</span>
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin:14px 0 8px">✅ AVAILABLE SKILLS (${matched.length})</div>
          ${matched.map(sk=>`
            <div class="skill-check">
              <i class="fas fa-check-circle icon-ok"></i>
              <span style="color:var(--text-secondary)">${sk}</span>
              <span class="badge badge-green" style="margin-left:auto">Have</span>
            </div>`).join('')}
          ${matched.length===0?'<div style="color:var(--text-dim);font-size:12px;padding:8px 0">None yet</div>':''}

          <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin:14px 0 8px">❌ MISSING SKILLS (${missing.length})</div>
          ${missing.map(sk=>`
            <div class="skill-check">
              <i class="fas fa-times-circle icon-miss"></i>
              <span style="color:var(--text-secondary)">${sk}</span>
              <span class="badge badge-red" style="margin-left:auto">Missing</span>
            </div>`).join('')}
          ${missing.length===0?'<div style="color:var(--green);font-size:12px;padding:8px 0">🎉 All skills covered!</div>':''}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">📈 Current Skills Profile</div>
        </div>
        <div class="card-body">
          ${student.skills.length ? student.skills.map(sk=>`
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;margin-bottom:5px">
                <span style="font-size:13px;color:var(--text-secondary)">${sk.name}</span>
                <span style="font-size:11px;color:var(--text-dim)">Score: ${sk.getTalentScore()}/30</span>
              </div>
              <div class="score-meter">
                <div class="score-row">
                  <span class="score-row-label">Proficiency</span>
                  <span class="score-row-val">${sk.proficiency}</span>
                  <div class="score-row-bar"><div class="score-row-fill" style="width:${sk.proficiency*10}%;background:var(--accent)"></div></div>
                </div>
                <div class="score-row">
                  <span class="score-row-label">Interest</span>
                  <span class="score-row-val">${sk.interest}</span>
                  <div class="score-row-bar"><div class="score-row-fill" style="width:${sk.interest*10}%;background:var(--cyan)"></div></div>
                </div>
                <div class="score-row">
                  <span class="score-row-label">Demand</span>
                  <span class="score-row-val">${sk.demand}</span>
                  <div class="score-row-bar"><div class="score-row-fill" style="width:${sk.demand*10}%;background:var(--green)"></div></div>
                </div>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><p>No skills</p></div>'}
        </div>
      </div>
    </div>
  `;
}

// =============================
// GROWTH ROADMAP
// =============================
function populateRoadmapDropdown() {
  const s = document.getElementById('roadmap-student-select');
  s.innerHTML = '<option value="">Select Student</option>' + students.map(st=>`<option value="${st.id}">${st.name}</option>`).join('');
}

function renderRoadmap() {
  const sid = parseInt(document.getElementById('roadmap-student-select').value)||0;
  const area = document.getElementById('roadmap-area');
  if (!sid) { area.innerHTML = '<div class="empty-state"><i class="fas fa-road"></i><p>Select a student</p></div>'; return; }

  const student = students.find(s=>s.id===sid);
  if (!student) return;

  const topCareer = getTopCareer(student);
  const roadmap = ROADMAP_DATA[topCareer.career] || { next:['Communication','Problem Solving','Version Control'], future:'Senior Professional', level:'Entry Level' };

  const stepIcons = ['🌱','📚','🛠️','🚀','⭐','🏆'];
  const stepColors = ['var(--green)','var(--accent)','var(--cyan)','var(--amber)','var(--purple)','var(--red)'];

  const currentSkillNames = student.skills.map(s=>s.name);

  area.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">🗺️ Growth Roadmap — ${student.name}</div>
        </div>
        <div class="card-body">

          <div class="roadmap-step">
            <div class="roadmap-dot" style="background:var(--green-dim);color:var(--green)">${stepIcons[0]}</div>
            <div>
              <div style="font-weight:600;color:var(--text-primary);font-size:14px">Current Level</div>
              <div style="font-size:13px;color:var(--text-secondary);margin-top:2px">${roadmap.level}</div>
              <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:4px">
                ${currentSkillNames.map(sk=>`<span class="badge badge-green">${sk}</span>`).join('')}
              </div>
            </div>
          </div>

          ${roadmap.next.map((skill, i) => {
            const has = currentSkillNames.includes(skill);
            return `
              <div class="roadmap-step">
                <div class="roadmap-dot" style="background:${has?'var(--green-dim)':'var(--accent-dim)'};color:${has?'var(--green)':'var(--accent)'}">${has?'✅':'📌'}</div>
                <div>
                  <div style="font-weight:600;color:var(--text-primary);font-size:14px">
                    ${has?'✓ ':''}Recommended Skill ${i+1}
                  </div>
                  <div style="font-size:13px;color:var(--text-secondary);margin-top:2px">${skill}</div>
                  ${has?'<span class="badge badge-green" style="margin-top:5px">Already Acquired</span>':'<span class="badge badge-purple" style="margin-top:5px">To Learn</span>'}
                </div>
              </div>
            `;
          }).join('')}

          <div class="roadmap-step">
            <div class="roadmap-dot" style="background:var(--amber-dim);color:var(--amber)">🏆</div>
            <div>
              <div style="font-weight:600;color:var(--text-primary);font-size:14px">Future Target</div>
              <div style="font-size:13px;color:var(--text-secondary);margin-top:2px">${roadmap.future}</div>
              <div style="font-size:11px;color:var(--text-dim);margin-top:4px">Expected after acquiring recommended skills</div>
            </div>
          </div>

        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">📊 Learning Progress</div>
        </div>
        <div class="card-body">
          <div style="margin-bottom:20px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">CAREER MATCH</div>
            <div style="font-family:var(--font-display);font-size:36px;font-weight:700;color:var(--text-primary)">${topCareer.pct}%</div>
            <div style="font-size:13px;color:var(--text-secondary)">${topCareer.career}</div>
            <div class="career-match-bar" style="margin-top:8px">
              <div class="career-match-fill" style="width:${topCareer.pct}%;background:${topCareer.pct>=80?'var(--green)':topCareer.pct>=50?'var(--amber)':'var(--red)'}"></div>
            </div>
          </div>

          <div class="divider"></div>

          <div>
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">SKILL ACQUISITION PROGRESS</div>
            ${roadmap.next.map(skill => {
              const has = currentSkillNames.includes(skill);
              return `
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
                  <div style="width:20px;height:20px;border-radius:50%;background:${has?'var(--green-dim)':'var(--border)'};border:1.5px solid ${has?'var(--green)':'var(--text-dim)'};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${has?'<i class="fas fa-check" style="font-size:9px;color:var(--green)"></i>':''}
                  </div>
                  <span style="font-size:13px;color:${has?'var(--text-secondary)':'var(--text-dim)'};text-decoration:${has?'line-through':''}">${skill}</span>
                  ${has?'<span class="badge badge-green" style="margin-left:auto;font-size:10px">Done</span>':''}
                </div>
              `;
            }).join('')}
          </div>

          <div class="divider"></div>

          <div style="background:var(--accent-dim);border:1px solid var(--border-glow);border-radius:var(--radius-md);padding:14px">
            <div style="font-size:12px;color:var(--accent-light);font-weight:600;margin-bottom:4px">💡 AI RECOMMENDATION</div>
            <div style="font-size:13px;color:var(--text-secondary)">Focus on <strong style="color:var(--text-primary)">${roadmap.next.find(s=>!currentSkillNames.includes(s))||roadmap.next[0]}</strong> next. It has the highest demand in the ${topCareer.career} field and will boost your match score significantly.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// =============================
// PROFILE VIEW
// =============================
function goToStudentPage(page, id) {
  closeModal('modal-profile');
  showPage(page, id);
}

function viewProfile(id) {
  const s = students.find(st=>st.id===id);
  if (!s) return;
  const top = getTopCareer(s);
  document.getElementById('profile-content').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;padding:16px;background:var(--bg-secondary);border-radius:var(--radius-md)">
      <div class="avatar" style="width:56px;height:56px;font-size:20px;background:${getAvatarColor(s.id)}">${getInitials(s.name)}</div>
      <div>
        <div style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--text-primary)">${s.name}</div>
        <div style="font-size:13px;color:var(--text-secondary)">${s.email}</div>
        <div style="margin-top:6px;display:flex;gap:6px">
          <span class="badge badge-purple">${s.dept}</span>
          <span class="badge badge-gray">${s.sem} Sem</span>
          <span class="badge badge-cyan">GPA: ${s.gpa}</span>
        </div>
      </div>
    </div>
    <div class="grid-2" style="margin-bottom:16px">
      <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:14px;text-align:center">
        <div style="font-family:var(--font-display);font-size:28px;font-weight:700;color:var(--accent-light)">${s.getAverageTalentScore()}</div>
        <div style="font-size:12px;color:var(--text-dim)">Avg Talent Score</div>
      </div>
      <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:14px;text-align:center">
        <div style="font-family:var(--font-display);font-size:28px;font-weight:700;color:var(--cyan)">${s.skills.length}</div>
        <div style="font-size:12px;color:var(--text-dim)">Skills</div>
      </div>
    </div>
    <div style="margin-bottom:14px">
      <div style="font-size:12px;color:var(--text-dim);font-weight:600;margin-bottom:8px">SKILLS</div>
      ${s.skills.length ? s.skills.map(sk=>`
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
          <span style="color:var(--text-secondary)">${sk.name}</span>
          <div style="display:flex;gap:6px;align-items:center">
            <span style="font-size:11px;color:var(--text-dim)">P:${sk.proficiency} I:${sk.interest} D:${sk.demand}</span>
            <span class="badge badge-purple">${sk.getTalentScore()}</span>
          </div>
        </div>
      `).join('') : '<p style="color:var(--text-dim);font-size:13px">No skills added</p>'}
    </div>
    <div style="background:var(--accent-dim);border:1px solid var(--border-glow);border-radius:var(--radius-md);padding:12px">
      <div style="font-size:12px;color:var(--accent-light);font-weight:600;margin-bottom:4px">🎯 BEST CAREER MATCH</div>
      <div style="font-size:15px;font-weight:600;color:var(--text-primary)">${top.career} <span style="font-size:13px;color:var(--text-secondary)">(${top.pct}% match)</span></div>
    </div>
    <div style="margin-top:16px">
      <div style="font-size:12px;color:var(--text-dim);font-weight:600;margin-bottom:8px">QUICK ACTIONS</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-secondary btn-sm" onclick="goToStudentPage('careers', ${s.id})"><i class="fas fa-compass"></i> View Careers</button>
        <button class="btn btn-secondary btn-sm" onclick="goToStudentPage('gapanalysis', ${s.id})"><i class="fas fa-chart-bar"></i> Gap Analysis</button>
        <button class="btn btn-secondary btn-sm" onclick="goToStudentPage('roadmap', ${s.id})"><i class="fas fa-road"></i> Growth Roadmap</button>
      </div>
    </div>
  `;
  document.getElementById('modal-profile').classList.add('open');
}

// =============================
// CRUD OPERATIONS
// =============================
function openAddStudentModal() {
  document.getElementById('student-edit-id').value = '';
  document.getElementById('student-name').value = '';
  document.getElementById('student-email').value = '';
  document.getElementById('student-dept').value = '';
  document.getElementById('student-gpa').value = '';
  document.getElementById('modal-student-title').textContent = 'Add Student';
  document.getElementById('modal-student').classList.add('open');
}

function editStudent(id) {
  const s = students.find(st=>st.id===id);
  if (!s) return;
  document.getElementById('student-edit-id').value = id;
  document.getElementById('student-name').value = s.name;
  document.getElementById('student-email').value = s.email;
  document.getElementById('student-dept').value = s.dept;
  document.getElementById('student-sem').value = s.sem;
  document.getElementById('student-gpa').value = s.gpa;
  document.getElementById('modal-student-title').textContent = 'Edit Student';
  document.getElementById('modal-student').classList.add('open');
}

function saveStudent() {
  const name = document.getElementById('student-name').value.trim();
  const email = document.getElementById('student-email').value.trim();
  const dept = document.getElementById('student-dept').value.trim();
  const sem = document.getElementById('student-sem').value;
  const gpa = parseFloat(document.getElementById('student-gpa').value)||0;
  const editId = parseInt(document.getElementById('student-edit-id').value)||0;

  if (!name) { showNotification('Name is required', 'error'); return; }

  if (editId) {
    const s = students.find(st=>st.id===editId);
    if (s) { s.name=name; s.email=email; s.dept=dept; s.sem=sem; s.gpa=gpa; }
    showNotification('Student updated', 'success');
  } else {
    students.push(new Student(nextStudentId++, name, email, dept, sem, gpa));
    showNotification('Student added', 'success');
  }
  saveToStorage();
  closeModal('modal-student');
  if (currentPage==='students') renderStudentsTable();
  if (currentPage==='dashboard') renderDashboard();
}

function deleteStudent(id) {
  if (!confirm('Delete this student and all their skills?')) return;
  students = students.filter(s=>s.id!==id);
  saveToStorage();
  showNotification('Student deleted', 'success');
  renderStudentsTable();
  if (currentPage==='dashboard') renderDashboard();
}

function openAddSkillModal() {
  document.getElementById('skill-edit-id').value = '';
  document.getElementById('skill-edit-sid').value = '';
  document.getElementById('skill-name').value = '';
  document.getElementById('skill-proficiency').value = 'intermediate';
  document.getElementById('skill-interest').value = 'medium';
  document.getElementById('modal-skill-title').textContent = 'Add Skill';
  const sel = document.getElementById('skill-student-id');
  sel.innerHTML = students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  document.getElementById('modal-skill').classList.add('open');
}

function openAddSkillForStudent(sid) {
  openAddSkillModal();
  document.getElementById('skill-student-id').value = sid;
}

function editSkill(sid, skillId) {
  const student = students.find(s=>s.id===sid);
  const sk = student?.skills.find(s=>s.id===skillId);
  if (!sk) return;
  document.getElementById('skill-edit-id').value = skillId;
  document.getElementById('skill-edit-sid').value = sid;
  document.getElementById('skill-name').value = sk.name;
  document.getElementById('skill-proficiency').value = scoreToLevel(PROFICIENCY_LEVELS, sk.proficiency);
  document.getElementById('skill-interest').value = scoreToLevel(INTEREST_LEVELS, sk.interest);
  document.getElementById('skill-category').value = sk.category;
  document.getElementById('modal-skill-title').textContent = 'Edit Skill';
  const sel = document.getElementById('skill-student-id');
  sel.innerHTML = students.map(s=>`<option value="${s.id}" ${s.id===sid?'selected':''}>${s.name}</option>`).join('');
  document.getElementById('modal-skill').classList.add('open');
}

function saveSkill() {
  const sid = parseInt(document.getElementById('skill-student-id').value)||0;
  const name = document.getElementById('skill-name').value.trim();
  const p = levelToScore(PROFICIENCY_LEVELS, document.getElementById('skill-proficiency').value);
  const i = levelToScore(INTEREST_LEVELS, document.getElementById('skill-interest').value);
  const d = getSkillDemand(name);
  const cat = document.getElementById('skill-category').value;
  const editSkillId = parseInt(document.getElementById('skill-edit-id').value)||0;
  const editSid = parseInt(document.getElementById('skill-edit-sid').value)||0;

  if (!name) { showNotification('Skill name required', 'error'); return; }

  if (editSkillId) {
    const student = students.find(s=>s.id===editSid);
    const sk = student?.skills.find(s=>s.id===editSkillId);
    if (sk) { sk.name=name; sk.proficiency=p; sk.interest=i; sk.demand=d; sk.category=cat; }
    showNotification('Skill updated', 'success');
  } else {
    const student = students.find(s=>s.id===sid);
    if (student) { student.skills.push(new Skill(nextSkillId++, name, p, i, d, cat)); }
    showNotification('Skill added', 'success');
  }
  saveToStorage();

  closeModal('modal-skill');
  if (currentPage==='skills') renderSkillsPage();
  if (currentPage==='dashboard') renderDashboard();
}

function deleteSkill(sid, skillId) {
  if (!confirm('Delete this skill?')) return;
  const student = students.find(s=>s.id===sid);
  if (student) student.skills = student.skills.filter(sk=>sk.id!==skillId);
  saveToStorage();
  showNotification('Skill deleted', 'success');
  renderSkillsPage();
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// Close any open modal or the mobile sidebar drawer on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    closeSidebar();
  }
});

// =============================
// NOTIFICATIONS
// =============================
function showNotification(msg, type='success') {
  const n = document.getElementById('notification');
  const icon = document.getElementById('notif-icon');
  const text = document.getElementById('notif-text');
  icon.className = type==='success'?'fas fa-check-circle':'fas fa-exclamation-circle';
  icon.style.color = type==='success'?'var(--green)':'var(--red)';
  text.textContent = msg;
  n.className = `notification ${type} show`;
  setTimeout(()=>n.classList.remove('show'), 3000);
}

// =============================
// EXPORT
// =============================
function exportData() {
  const data = {
    exported: new Date().toISOString(),
    students: students.map(s=>({
      id:s.id, name:s.name, email:s.email, dept:s.dept, sem:s.sem, gpa:s.gpa,
      avgTalentScore:s.getAverageTalentScore(),
      topCareer:getTopCareer(s),
      skills:s.skills.map(sk=>({name:sk.name,proficiency:sk.proficiency,interest:sk.interest,demand:sk.demand,talentScore:sk.getTalentScore()}))
    }))
  };
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'talentgenome-export.json';
  a.click();
  showNotification('Data exported', 'success');
}

// =============================
// DOCUMENTATION PAGE
// =============================
function renderDocs() {
  document.getElementById('docs-content').innerHTML = `
  <div style="max-width:800px">

    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">📄 Project Abstract</div></div>
      <div class="card-body" style="color:var(--text-secondary);line-height:1.8">
        TalentGenome is a Skill Intelligence Platform built to analyze, rank, and recommend careers for students based on their skill profiles. The system implements core Data Structures and Algorithms concepts — specifically Linear Search, Binary Search, Merge Sort, and Quick Sort — to process and present talent data meaningfully. Each student possesses a unique "Talent DNA" represented as a collection of skills with quantified proficiency, interest, and market demand values. The system calculates Talent Scores, performs efficient searches and sorts, identifies skill gaps against target careers, and generates personalized growth roadmaps.
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">🎯 Problem Statement</div></div>
      <div class="card-body" style="color:var(--text-secondary);line-height:1.8">
        Students often lack structured insight into their skill portfolios and how they align with real-world career opportunities. Without a systematic approach to skill analysis, students cannot identify gaps, prioritize learning, or understand their competitive standing. TalentGenome solves this by applying DSA-powered analysis to create a quantified, comparable view of every student's talent profile and career readiness.
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">⚙️ DSA Concepts Used</div></div>
      <div class="card-body">
        <div class="docs-grid-2" style="display:grid;gap:14px">
          ${[
            ['Linear Search O(n)', 'Scans every element sequentially. Simple, works on unsorted data. Best for small datasets.', 'cyan'],
            ['Binary Search O(log n)', 'Divides sorted array in half each iteration. Extremely efficient for large datasets.', 'purple'],
            ['Merge Sort O(n log n)', 'Divide-and-conquer: splits array into halves, recursively sorts, then merges. Stable sort.', 'green'],
            ['Quick Sort O(n log n) avg', 'Picks a pivot, partitions around it. In-place, very fast in practice. O(n²) worst case.', 'amber'],
          ].map(([title,desc,col])=>`
            <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius-md);padding:14px">
              <div class="badge badge-${col}" style="margin-bottom:8px">${title}</div>
              <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">${desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">📥 Sample Input / Output</div></div>
      <div class="card-body">
        <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;font-family:var(--font-mono);font-size:12px;line-height:2;color:var(--text-secondary)">
          <span style="color:var(--accent-light)">// Student: Ali Hassan</span><br>
          Skills: Python (P=9, I=9, D=10) → Score: 28<br>
          Skills: Machine Learning (P=8, I=9, D=10) → Score: 27<br>
          Skills: Statistics (P=7, I=8, D=9) → Score: 24<br>
          <br>
          <span style="color:var(--cyan)">Talent Score (avg):</span> 26<br>
          <span style="color:var(--green)">Top Career Match:</span> Data Scientist (75%)<br>
          <span style="color:var(--amber)">Missing Skills:</span> Data Visualization<br>
          <span style="color:var(--purple)">Next Recommended:</span> Deep Learning<br>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">❓ Viva Questions & Answers</div></div>
      <div class="card-body">
        ${[
          ['What is the time complexity of Binary Search?', 'O(log n) — it halves the search space in each iteration, making it highly efficient for sorted arrays.'],
          ['Why does Binary Search require a sorted array?', 'Binary Search compares the target to the middle element and discards half the array. If unsorted, we cannot determine which half to discard.'],
          ['What is the difference between Merge Sort and Quick Sort?', 'Merge Sort is stable with guaranteed O(n log n); it uses extra space. Quick Sort is in-place, faster in practice, but O(n²) worst case with bad pivot selection.'],
          ['What is a Talent Score?', 'Talent Score = Proficiency + Interest + Market Demand. It quantifies a skill\'s value on a scale of 3–30.'],
          ['What data structure stores student skills?', 'An ArrayList (array) of Skill objects within each Student object — demonstrating encapsulation and OOP.'],
          ['How does the Career Recommendation Engine work?', 'It compares the student\'s skill set against predefined required skills for each career path and calculates a percentage match: (matched / required) × 100.'],
          ['What is Skill Gap Analysis?', 'It identifies skills a student lacks compared to the requirements of their target career, helping prioritize learning.'],
          ['What is the space complexity of Merge Sort?', 'O(n) — it requires auxiliary arrays during the merge step.'],
        ].map(([q,a])=>`
          <div style="margin-bottom:14px;padding:14px;background:var(--bg-secondary);border-radius:var(--radius-md);border-left:3px solid var(--accent)">
            <div style="font-weight:600;color:var(--text-primary);margin-bottom:5px;font-size:13px">Q: ${q}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.7"><span style="color:var(--green)">A:</span> ${a}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">🚀 Future Enhancements</div></div>
      <div class="card-body">
        <div class="docs-grid-2" style="display:grid;gap:10px">
          ${[
            ['🤖 AI-Powered Recommendations', 'Use ML models for smarter career matching'],
            ['📊 Analytics Dashboard', 'Charts and trend visualization'],
            ['☁️ Cloud Persistence', 'Store data in Firebase or MongoDB'],
            ['🔗 LinkedIn Integration', 'Auto-import skills from profiles'],
            ['📱 Mobile App', 'React Native cross-platform app'],
            ['🎓 Course Suggestions', 'Link missing skills to Coursera/Udemy courses'],
          ].map(([title,desc])=>`
            <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px">
              <div style="font-weight:500;color:var(--text-primary);font-size:13px;margin-bottom:3px">${title}</div>
              <div style="font-size:12px;color:var(--text-dim)">${desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

  </div>`;
}

// =============================
// INIT
// =============================
if (!loadFromStorage()) {
  initSampleData();
  saveToStorage();
}
renderDashboard();
