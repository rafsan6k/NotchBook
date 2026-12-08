# Wafflekit

> **Your tools. Your device. Your data.**

Wafflekit is a free, open-source collection of 18 practical student utilities brought together in a single, distraction-free web workspace. Built around a privacy-first, backend-free, local-first architecture, every tool runs directly in your browser without user accounts, cloud storage, or unnecessary tracking.

---

## Why Wafflekit

Students routinely switch between disconnected, ad-heavy websites for focus timers, GPA checks, PDF merging, word counts, flashcards, and attendance logs. Wafflekit brings those everyday academic and student-life tools together into one fast, consistent workspace inspired by calm print typography—with full Light, Dark, and System theme support.

- **Zero accounts or sign-up walls:** Open any tool and start immediately with no registration or email required.
- **Local-first storage:** Preferences stay in `localStorage`, and structured records stay in browser `IndexedDB` on your device.
- **In-browser file handling:** PDF merging, splitting, optimization, and image-to-PDF conversion happen directly in browser memory via `pdf-lib`.
- **Transparent math & limits:** Grading scales, reading-speed assumptions, character-counting rules, and PDF optimization limits are shown clearly beside each tool.

---

## Features — All 18 Tools

Wafflekit organizes 18 complete tools across six categories:

### 1. Productivity
* **01. Pomodoro Timer** — Configurable focus, short break, and long break sessions using accurate wall-clock timing and optional audio chimes.
* **02. Study Planner** — Personal study checklist with subjects, due dates, estimated durations, and status filters (`All`, `Upcoming`, `Overdue`, `Completed`).
* **03. Exam Countdown** — Track days and hours remaining until upcoming exams with chronological sorting and clear past-date handling.

### 2. Calculators
* **04. Scientific Calculator** — Deterministic expression parser supporting arithmetic, powers, roots, factorials, constants (`pi`, `e`), logarithms, and `DEG`/`RAD` trigonometry without `eval`.
* **05. GPA Calculator** — Compute weighted GPA across US 4.0 Standard, 4.3 Plus/Minus, or Percentage-to-4.0 scales with full quality-point breakdowns.
* **06. Percentage Calculator** — Solve `X% of Y`, part-to-whole ratios, percentage increase/decrease, and percentage change with step-by-step formulas.
* **07. Unit Converter** — Convert length, mass, temperature (`°C`, `°F`, `K`), volume, time, and speed with verified conversion factors.

### 3. PDF & Documents
* **08. PDF Merger** — Combine multiple PDF files in your chosen order directly inside browser memory.
* **09. PDF Splitter** — Inspect page counts and extract specific pages or ranges (e.g., `1-3, 5, 8-10`) into a new PDF.
* **10. PDF Compressor** — Apply lossless object-stream optimization and optional metadata cleanup locally, with exact before-and-after byte metrics.
* **11. Image to PDF** — Assemble ordered JPEG and PNG images into a clean multi-page PDF with A4, Letter, or image-fit sizing and orientation controls.

### 4. Text & Writing
* **12. Word Counter** — Live counts for words, characters (with/without spaces), sentences, paragraphs, and customizable WPM reading time.
* **13. Character Counter** — Track strict character limits with both visual Unicode grapheme cluster counts and UTF-16 code-unit counts.
* **14. Text Formatter** — Clean up text case (`UPPERCASE`, `lowercase`, `Title Case`), extra whitespace, duplicate blank lines, and line breaks cleanly.

### 5. Study & Learning
* **15. Flashcard Maker** — Build multiple decks, flip question-answer cards, reorder items, track `Known` / `Needs Review` ratings, and export/import JSON decks.
* **16. Quiz Maker** — Author multiple-choice practice quizzes with validated answer keys, attempt scoring, and full answer review.

### 6. Student Management
* **17. Budget Planner** — Log student income and expenses with currency display labels, category/month filters, and net balance tracking.
* **18. Attendance Tracker** — Track attended, absent, and excused classes per course with configurable excused-session denominator rules.

---

## Privacy & Architecture

Wafflekit is engineered around a strict **backend-free, local-first** design:

- **No Remote Backend or Database:** There is no user authentication service, remote database, or cloud file storage.
- **Browser Persistence:**
  - `localStorage` stores lightweight UI preferences (theme mode, favorites, recent tool history, and Pomodoro timer settings).
  - `IndexedDB` stores structured user data (study tasks, exam countdowns, GPA courses, flashcard decks, quizzes, budget entries, and attendance records).
- **Client-Side Document Processing:** PDF and image uploads are validated by binary file headers and processed purely in browser RAM (`pdf-lib`). Files are never uploaded to any external server.
- **Network Behavior:** Loading Wafflekit fetches only the static application bundle, SVG icons, and Google Fonts (`Source Sans 3` and `JetBrains Mono`). No advertising scripts, behavioral tracking pixels, or analytics SDKs are included.
- **Data Reset & Portability:** Users can wipe all saved Wafflekit data anytime from the **Privacy & Local Storage** page (`/privacy`). Clearing browser site data also removes local records; export flashcard decks via JSON if you want backups.

---

## Tech Stack

- **React 19** & **TypeScript**
- **Vite** (Development server & production bundler)
- **Tailwind CSS v4** (Design tokens, light/dark themes, responsive layout)
- **React Router DOM v7** (Client-side routing with lazy-loaded pages)
- **pdf-lib** (Client-side PDF creation, merging, splitting, and optimization)
- **Lucide React** (UI iconography)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- `npm` (or `bun`)

### Installation & Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/wafflekit.git
   cd wafflekit
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the optimized static production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npx tsx --test src/lib/tools/allTools.test.ts` | Run the automated unit test suite across all 18 tools |

---

## Project Structure

```text
wafflekit/
├── public/                 # Favicon (favicon.svg), robots.txt, and sitemap.xml
├── src/
│   ├── components/         # Shared layout (header, footer) and UI components
│   ├── context/            # AppStateContext (theme, favorites, recents, announcements)
│   ├── data/               # Tool registry (18 tools) and 6 category definitions
│   ├── features/           # Feature workspaces organized by tool category
│   ├── hooks/              # Document title, meta tags, and canonical URL hooks
│   ├── lib/                # Local storage, IndexedDB wrappers, calculator/PDF helpers, tests
│   ├── pages/              # Route views (Home, Directory, Category, Tool, Favorites, About, Contact, Privacy, 404)
│   ├── types/              # Shared TypeScript interfaces
│   ├── App.tsx             # Root application shell and client-side routes
│   └── main.tsx            # Entry point
├── index.html              # HTML shell with Open Graph, Twitter Card, and Schema.org metadata
├── metadata.json           # Application metadata
├── package.json            # Dependencies and scripts
└── vite.config.ts          # Vite configuration
```

---

## Deployment

Wafflekit compiles to a fully static Single Page Application (`dist/`) and can be hosted on **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.

### Deploying on Vercel

1. Push the repository to GitHub.
2. Import the repository in the Vercel dashboard.
3. Keep the Vite build defaults:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Configure an SPA fallback rewrite to `/index.html` (if not handled automatically by your host) so direct links to routes like `/tools/gpa-calculator` or `/privacy` resolve properly.

---

## Contributing

Contributions, bug reports, and ideas for student utilities are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Make your changes and run `npm run lint`, `npm run build`, and `npx tsx --test src/lib/tools/allTools.test.ts`.
4. Commit your changes (`git commit -m "Add your feature"`).
5. Push to your branch (`git push origin feature/your-feature`) and open a Pull Request.

---

## License

All rights reserved by the project author unless an open-source license file (`LICENSE`) is added to the repository.
