# Wafflekit

> **Your tools. Your device. Your data.**

Wafflekit is a free, open-source collection of practical utilities built for students worldwide. It brings everyday academic, calculation, document, and study tools together into a single, distraction-free web workspace without requiring accounts or cloud subscriptions.

---

## Introduction

Students routinely jump between disconnected websites for focus timers, GPA checks, PDF merging, text counting, flashcards, and attendance tracking. Wafflekit consolidates 18 focused utilities into one fast, lightweight interface that runs directly in your browser.

- **No sign-up walls:** Start using any tool instantly without creating an account or providing an email address.
- **Local-first execution:** Calculations, study planners, flashcards, and PDF operations run locally on your machine.
- **Calm editorial design:** A clean, warm interface inspired by print typography and editorial layouts, with light, dark, and system theme modes.

---

## Features

Wafflekit includes 18 fully implemented tools across six categories:

### 1. Productivity
* **01. Pomodoro Timer:** Time your study blocks and breaks with customizable session lengths and wall-clock accuracy.
* **02. Study Planner:** Organize homework, reading assignments, and project deadlines in a simple checklist.
* **03. Exam Countdown:** Track days and hours remaining until midterm and final exams.

### 2. Calculators
* **04. Scientific Calculator:** Evaluate arithmetic, powers, trigonometric functions, and logarithms safely in your browser.
* **05. GPA Calculator:** Calculate semester or cumulative GPA across configurable 4.0, 4.3, or percentage scales.
* **06. Percentage Calculator:** Solve discounts, test scores, markups, and percent changes with step-by-step formulas.
* **07. Unit Converter:** Convert length, weight, temperature, volume, time, and speed instantly.

### 3. PDF & Documents
* **08. PDF Merger:** Combine multiple PDF files into one clean document directly in browser memory.
* **09. PDF Splitter:** Extract specific pages or page ranges from a PDF into a new downloadable document.
* **10. PDF Compressor:** Optimize PDF internal structure and streams with exact before-and-after size metrics.
* **11. Image to PDF:** Turn photos of lecture notes, whiteboard sketches, or scans into a clean multi-page PDF.

### 4. Text & Writing
* **12. Word Counter:** Count words, characters, sentences, and estimated reading time as you type.
* **13. Character Counter:** Track strict character counts with or without spaces, lines, and social media limits.
* **14. Text Formatter:** Fix capitalization, remove extra spaces, and clean up messy line breaks.

### 5. Study & Learning
* **15. Flashcard Maker:** Build study decks, flip question-answer cards, and track self-ratings (Known / Needs Review).
* **16. Quiz Maker:** Author multiple-choice practice quizzes and test yourself with transparent scoring.

### 6. Student Management
* **17. Budget Planner:** Track student expenses, allowances, and remaining savings in a simple ledger.
* **18. Attendance Tracker:** Keep track of class attendance, absences, and excused days per course.

---

## Privacy & Architecture

Wafflekit is designed around a strict local-first, backend-free architecture:

- **No Remote Database:** There is no server-side user database or cloud storage account backing your data.
- **Browser Storage:** 
  - `localStorage` is used for lightweight preferences (theme settings, favorites, recent tools history, and timer settings).
  - `IndexedDB` is used for structured records (study planner tasks, exam countdowns, GPA logs, flashcard decks, quizzes, budget entries, and attendance records).
- **In-Memory File Processing:** PDF and image operations (`pdf-lib`) execute entirely within browser memory. Files are never uploaded to any remote server.
- **Network Requests:** Loading Wafflekit fetches static web assets, icons, and Google Fonts needed to render the interface, without advertising scripts or behavioral tracking pixels.
- **Limitations:** Clearing your browser site data or cookies will erase your saved local records. Exporting important flashcard decks or notes when needed is recommended.

---

## Screenshots

*(Screenshots of the Wafflekit homepage, tool directory, and calculator workspaces can be added here once published.)*

---

## Tech Stack

Wafflekit is built using modern web standards:
- **React 19** & **TypeScript**
- **Vite** (Fast build tool and dev server)
- **Tailwind CSS v4** (Styling and design tokens)
- **React Router DOM v7** (Client-side routing)
- **pdf-lib** (Client-side PDF manipulation)
- **Lucide React** (Icons)

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18 or higher recommended) installed on your system.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/wafflekit.git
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

4. Build for production:
   ```bash
   npm run build
   ```

---

## Project Structure

```text
wafflekit/
├── public/             # Static assets, robots.txt, sitemap.xml, and favicon
├── src/
│   ├── components/     # Shared layout, navigation, and UI components
│   ├── context/        # AppStateContext (theme, favorites, recents)
│   ├── data/           # Tool registry (all 18 tools) and categories
│   ├── features/       # Tool-specific calculation and workspace modules
│   ├── hooks/          # Document meta and utility hooks
│   ├── lib/            # Storage, IndexedDB helpers, and PDF utilities
│   ├── pages/          # Route page components (Home, Tools, About, Privacy, etc.)
│   ├── types/          # TypeScript interface definitions
│   ├── App.tsx         # Root component and router configuration
│   └── main.tsx        # Application entry point
├── index.html          # HTML entry point with OpenGraph & Schema.org tags
├── package.json        # Dependencies and build scripts
└── vite.config.ts      # Vite bundler configuration
```

---

## Deployment

Wafflekit is a fully static Single Page Application (SPA) and can be deployed on any static hosting platform such as Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

To deploy on Vercel:
1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Use the default build settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Deploy.

---

## Contributing

Contributions, bug reports, and suggestions for new student tools are welcome.

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/new-tool`).
3. Commit your changes (`git commit -m 'Add new utility'`).
4. Push to the branch (`git push origin feature/new-tool`).
5. Open a Pull Request.

---

## License

This project currently has no specified open-source license. All rights reserved by the repository authors.

---

## Contact & Links

- **Repository:** [GitHub Repository Placeholder](https://github.com/your-username/wafflekit)
- **Live Preview:** [Development App URL](https://ais-dev-ipwb3o5slwzh632tb7lwhe-667567495706.asia-east1.run.app)
