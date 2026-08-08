# 🧬 TalentGenome — Skill Intelligence Platform

TalentGenome is a browser-based dashboard that tracks students, their skills, and matches them to careers. It's built as a **DSA (Data Structures & Algorithms) demonstration project** — every core feature (search, sort, ranking, gap analysis) is powered by a classic algorithm implemented from scratch in plain JavaScript.

## ✨ Features

- **Dashboard** — overview stats, top-talent leaderboard, most in-demand skills, and career distribution across all students.
- **Students** — add, edit, delete, and filter student profiles (name, email, department, semester, GPA).
- **Skills** — manage each student's skills with proficiency and interest levels; market demand is looked up automatically rather than self-reported.
- **Search & Sort** — run **Linear Search** or **Binary Search** to find students/skills, and **Merge Sort** or **Quick Sort** to order them by talent score, demand, or proficiency.
- **Rankings** — leaderboard of students ranked by total/average talent score.
- **Career Recommendations** — matches each student's skill set against a library of career profiles (Data Analyst, Data Scientist, Software Engineer, Frontend Developer, UX Designer, ML Engineer, Backend Developer, Cloud Engineer) and returns a best-fit percentage.
- **Skill Gap Analysis** — shows exactly which skills a student is missing for a chosen target career.
- **Growth Roadmap** — suggests the next skills to learn and the likely next career step.
- **DSA Demonstration Mode** — a step-by-step visual trace of the search/sort algorithm as it runs, for teaching/demo purposes.
- **Data Export & Reset** — export all data as JSON, or reset back to the bundled sample dataset.

## 🧠 Core Algorithms

| Feature | Algorithm | Location |
|---|---|---|
| Search & Sort → Search | Linear Search, Binary Search | `script.js` |
| Search & Sort → Sort | Merge Sort, Quick Sort | `script.js` |
| Talent Score | `Proficiency + Interest + Market Demand` | `Skill.getTalentScore()` in `script.js` |
| Career Match | Skill-overlap matching against `CAREER_MAP` | `getCareerMatch()` in `script.js` |

## 🗂️ Data Model

- **Student** — `id, name, email, dept, sem, gpa, skills[]`
- **Skill** — `id, name, proficiency (1–10), interest (1–10), demand (auto-looked-up, 1–10), category`
- Market demand comes from a built-in lookup table (`SKILL_DEMAND_MAP`) reflecting real job-market value, not self-reported by the student.

## 🛠️ Tech Stack

- **HTML5 / CSS3** — `index.html`, `styles.css`
- **Vanilla JavaScript (ES6 classes)** — `script.js`, no frameworks or build step
- **Font Awesome** and **Google Fonts** (Inter, Space Grotesk, JetBrains Mono) loaded via CDN
- **localStorage** — all data persists locally in the browser (key: `talentgenome_data_v1`)

## 🚀 Getting Started

No installation or build step required.

1. Download/clone the three files: `index.html`, `styles.css`, `script.js` (keep them in the same folder).
2. Open `index.html` directly in any modern web browser.
3. The app loads with sample data on first run. Use **Reset Data** in the top bar at any time to restore it.

## 📁 Project Structure

```
TalentGenome_separated/
├── index.html    # App shell, layout, all page markup, and modals
├── styles.css     # Styling and theme
├── script.js      # Data model, algorithms, rendering, and app logic
└── README.md
```

## 📌 Notes

- This is a client-only project — there is no backend or database; all data lives in the browser's `localStorage`.
- Built as a course/portfolio project (v1.0, 2025) to demonstrate practical use of search and sorting algorithms in a real UI.
