import type { CategoryId, ToolRecord } from '../types/tools';

export const TOOL_REGISTRY: ToolRecord[] = [
  {
    id: 'pomodoro-timer',
    number: '01',
    name: 'Pomodoro Timer',
    slug: 'pomodoro-timer',
    categoryId: 'study-productivity',
    description: 'Configurable focus, short break, and long break sessions using accurate wall-clock timing.',
    longDescription: 'Work in structured focus intervals with customizable session lengths, long-break cycles, and optional browser audio chimes.',
    icon: 'Timer',
    keywords: ['focus', 'timer', 'pomodoro', 'study session', 'break', 'productivity'],
    status: 'available',
    featured: true,
    route: '/tools/pomodoro-timer',
    instructions: [
      'Adjust your focus, short break, long break minutes, and sessions per cycle before starting.',
      'Use Start, Pause, Resume, Skip, or Reset controls at any time.',
      'Optional audio alert plays only when you explicitly enable sound.',
    ],
    limitations: [
      'Browser notifications require your explicit permission and may behave differently when tabs are suspended by your OS.',
      'Timer settings are saved locally in this browser.',
    ],
    privacyNote: 'Runs 100% locally in your browser. Settings are saved in localStorage on this device only.',
    relatedToolIds: ['study-planner', 'exam-countdown', 'flashcard-maker'],
  },
  {
    id: 'study-planner',
    number: '02',
    name: 'Study Planner',
    slug: 'study-planner',
    categoryId: 'study-productivity',
    description: 'Organize study tasks with subjects, due dates, estimated durations, and completion status.',
    longDescription: 'Keep a clear personal checklist of upcoming, overdue, and completed assignments saved locally on your device.',
    icon: 'CalendarCheck',
    keywords: ['planner', 'tasks', 'homework', 'assignments', 'todo', 'schedule'],
    status: 'available',
    featured: false,
    route: '/tools/study-planner',
    instructions: [
      'Enter a required task title, optional subject, due date, and estimated duration in minutes.',
      'Filter between All, Upcoming, Overdue, and Completed tasks.',
      'Edit, mark complete, or delete tasks with instant local persistence.',
    ],
    limitations: [
      'Tasks are stored only in this browser. Clearing browser site data will remove your list.',
      'Does not sync across devices or provide cloud backup.',
    ],
    privacyNote: 'All tasks remain on your device in browser IndexedDB and are never transmitted to any server.',
    relatedToolIds: ['pomodoro-timer', 'exam-countdown', 'attendance-tracker'],
  },
  {
    id: 'exam-countdown',
    number: '03',
    name: 'Exam Countdown',
    slug: 'exam-countdown',
    categoryId: 'study-productivity',
    description: 'Track days and hours remaining until upcoming exams with clear past-date handling.',
    longDescription: 'Add multiple exam dates with subjects and notes, sorted automatically by nearest upcoming date.',
    icon: 'Hourglass',
    keywords: ['exam', 'countdown', 'test date', 'finals', 'deadline', 'days left'],
    status: 'available',
    featured: false,
    route: '/tools/exam-countdown',
    instructions: [
      'Add an exam title, local date and time, optional subject, and revision notes.',
      'Upcoming exams are sorted chronologically; past exams are clearly labeled as Passed.',
      'Edit or delete any exam card as schedules change.',
    ],
    limitations: [
      'Dates and times are evaluated against your device’s current local timezone.',
      'Stored locally in this browser’s IndexedDB without cross-device synchronization.',
    ],
    privacyNote: 'Exam entries are stored locally in browser IndexedDB and never leave your device.',
    relatedToolIds: ['study-planner', 'pomodoro-timer', 'flashcard-maker'],
  },
  {
    id: 'scientific-calculator',
    number: '04',
    name: 'Scientific Calculator',
    slug: 'scientific-calculator',
    categoryId: 'math-science',
    description: 'Evaluate arithmetic, powers, roots, trigonometry, and logarithms without unsafe code execution.',
    longDescription: 'A deterministic mathematical expression parser supporting parentheses, constants (pi, e), factorials, and selectable Degree/Radian modes.',
    icon: 'Calculator',
    keywords: ['math', 'calculator', 'trig', 'sin', 'cos', 'log', 'scientific', 'exponent'],
    status: 'available',
    featured: true,
    route: '/tools/scientific-calculator',
    instructions: [
      'Type an expression or click the keypad buttons, then press Calculate (=) or Enter.',
      'Switch between DEG (degrees) and RAD (radians) before evaluating trigonometric functions.',
      'Use Ans or history items to reuse previous valid calculations.',
    ],
    limitations: [
      'Uses IEEE-754 double-precision floating-point arithmetic; very large factorials above 170! overflow finite bounds.',
      'Does not perform symbolic algebra or graphing.',
    ],
    privacyNote: 'All calculations execute safely in your browser using a deterministic math parser.',
    relatedToolIds: ['gpa-calculator', 'percentage-calculator', 'unit-converter'],
  },
  {
    id: 'gpa-calculator',
    number: '05',
    name: 'GPA Calculator',
    slug: 'gpa-calculator',
    categoryId: 'math-science',
    description: 'Compute weighted grade point averages across configurable 4.0, 4.3, or custom scales.',
    longDescription: 'Calculate weighted GPA using sum(grade point × credit) / sum(credit) with clear grading scale rules and rounding disclosure.',
    icon: 'GraduationCap',
    keywords: ['gpa', 'grades', 'credits', 'college', 'semester', 'weighted average'],
    status: 'available',
    featured: true,
    route: '/tools/gpa-calculator',
    instructions: [
      'Choose a grading scale preset (US 4.0 Standard, 4.3 Plus/Minus, or Percentage-to-4.0) and verify the displayed scale table.',
      'Add each course name, credit value (> 0), and letter grade or percentage.',
      'View total credits, quality points, and weighted GPA rounded to 2 decimal places (with 4-decimal precision shown).',
    ],
    limitations: [
      'Grading scales vary widely by country and university; always verify your institution’s official transcript policy.',
      'Zero or negative credit hours are rejected from calculation.',
    ],
    privacyNote: 'Your course list and grades are computed locally, stored in browser IndexedDB, and never sent to any server.',
    relatedToolIds: ['percentage-calculator', 'attendance-tracker', 'study-planner'],
  },
  {
    id: 'percentage-calculator',
    number: '06',
    name: 'Percentage Calculator',
    slug: 'percentage-calculator',
    categoryId: 'math-science',
    description: 'Solve X% of Y, part-to-whole ratios, percentage increase/decrease, and percentage change.',
    longDescription: 'Four dedicated percentage modes with visible step-by-step formulas and strict zero-denominator validation.',
    icon: 'Percent',
    keywords: ['percent', 'percentage', 'increase', 'decrease', 'ratio', 'discount', 'score'],
    status: 'available',
    featured: false,
    route: '/tools/percentage-calculator',
    instructions: [
      'Select one of the four percentage modes.',
      'Enter your numeric values and review the displayed formula and exact calculation.',
      'Zero denominators are flagged clearly so invalid ratios cannot produce misleading results.',
    ],
    limitations: [
      'Floating-point display is rounded cleanly to up to 6 significant decimal places for readability.',
    ],
    privacyNote: 'All calculations run instantaneously in your browser with no network requests.',
    relatedToolIds: ['gpa-calculator', 'scientific-calculator', 'unit-converter'],
  },
  {
    id: 'unit-converter',
    number: '07',
    name: 'Unit Converter',
    slug: 'unit-converter',
    categoryId: 'math-science',
    description: 'Convert length, mass, temperature, volume, time, and speed with verified conversion factors.',
    longDescription: 'Accurately convert between metric, imperial, and scientific units, including absolute temperature scales (Celsius, Fahrenheit, Kelvin).',
    icon: 'ArrowLeftRight',
    keywords: ['units', 'convert', 'metric', 'imperial', 'temperature', 'kelvin', 'length', 'mass'],
    status: 'available',
    featured: false,
    route: '/tools/unit-converter',
    instructions: [
      'Select a measurement category (Length, Mass, Temperature, Volume, Time, or Speed).',
      'Choose source and target units and enter the value to convert.',
      'Use the Swap Units button to reverse conversion direction.',
    ],
    limitations: [
      'Only compatible units within the same physical dimension can be converted.',
      'Temperature conversions convert absolute scale points (e.g., 0 °C = 32 °F = 273.15 K), not temperature deltas.',
    ],
    privacyNote: 'Conversions are computed locally in your browser using deterministic unit constants.',
    relatedToolIds: ['scientific-calculator', 'percentage-calculator', 'gpa-calculator'],
  },
  {
    id: 'pdf-merger',
    number: '08',
    name: 'PDF Merger',
    slug: 'pdf-merger',
    categoryId: 'pdf-documents',
    description: 'Combine multiple PDF files in your chosen order directly inside the browser.',
    longDescription: 'Select PDF documents, reorder or remove them as needed, and merge them locally into a single downloadable PDF.',
    icon: 'FilePlus2',
    keywords: ['pdf', 'merge', 'combine', 'join', 'documents', 'bind'],
    status: 'available',
    featured: true,
    route: '/tools/pdf-merger',
    instructions: [
      'Select 2 or more PDF files (up to 15 files, 25 MB each, 60 MB total recommended for browser memory).',
      'Reorder files using the Up/Down buttons or remove unwanted files.',
      'Click Merge PDFs to generate and download the combined document.',
    ],
    limitations: [
      'Password-protected or encrypted PDFs cannot be merged in the browser.',
      'Very large files may be constrained by device RAM, especially on mobile browsers.',
    ],
    privacyNote: 'Files are processed strictly in browser memory using pdf-lib. Nothing is uploaded to any server.',
    relatedToolIds: ['pdf-splitter', 'pdf-compressor', 'image-to-pdf'],
  },
  {
    id: 'pdf-splitter',
    number: '09',
    name: 'PDF Splitter',
    slug: 'pdf-splitter',
    categoryId: 'pdf-documents',
    description: 'Extract specific pages or page ranges from a PDF into a new downloadable document.',
    longDescription: 'Inspect total page count, specify ranges such as "1-3, 5, 8-10", preview the selected page sequence, and extract locally.',
    icon: 'Scissors',
    keywords: ['pdf', 'split', 'extract', 'pages', 'range', 'trim'],
    status: 'available',
    featured: false,
    route: '/tools/pdf-splitter',
    instructions: [
      'Choose a single PDF file (up to 30 MB).',
      'Enter page numbers or ranges (e.g., 1-3, 5, 7-9) within the document’s page bounds.',
      'Review the previewed page list and click Extract Pages to download.',
    ],
    limitations: [
      'Encrypted or password-protected PDFs are unsupported and rejected with an explanation.',
      'Your original PDF file is never modified.',
    ],
    privacyNote: 'Your PDF stays in local browser memory and is never uploaded to a server.',
    relatedToolIds: ['pdf-merger', 'pdf-compressor', 'image-to-pdf'],
  },
  {
    id: 'pdf-compressor',
    number: '10',
    name: 'PDF Compressor',
    slug: 'pdf-compressor',
    categoryId: 'pdf-documents',
    description: 'Optimize PDF structure locally and view exact before-and-after file size metrics.',
    longDescription: 'Apply lossless object-stream compression and optional metadata stripping locally, with honest reporting if a PDF cannot be reduced further.',
    icon: 'Minimize2',
    keywords: ['pdf', 'compress', 'reduce', 'size', 'optimize', 'shrink'],
    status: 'available',
    featured: false,
    route: '/tools/pdf-compressor',
    instructions: [
      'Select a PDF file (up to 30 MB) to inspect its original size.',
      'Choose optimization options (object stream compression and optional metadata cleanup).',
      'Click Optimize PDF and compare the exact output size before downloading.',
    ],
    limitations: [
      'Browser-side lossless optimization compresses PDF structure and object streams; it does not lossy-recompress embedded raster images.',
      'Already-optimized or image-heavy PDFs may show minimal reduction or become slightly larger; we always disclose the exact size difference.',
    ],
    privacyNote: 'Processed entirely in your browser’s memory. Your PDF never leaves your device.',
    relatedToolIds: ['pdf-merger', 'pdf-splitter', 'image-to-pdf'],
  },
  {
    id: 'image-to-pdf',
    number: '11',
    name: 'Image to PDF',
    slug: 'image-to-pdf',
    categoryId: 'pdf-documents',
    description: 'Convert ordered JPEG and PNG images into a clean PDF with page size and orientation options.',
    longDescription: 'Assemble scans, lecture board photos, or PNG diagrams into a multi-page PDF with A4, Letter, or image-fit sizing.',
    icon: 'ImagePlus',
    keywords: ['image', 'jpg', 'jpeg', 'png', 'pdf', 'convert', 'scan'],
    status: 'available',
    featured: false,
    route: '/tools/image-to-pdf',
    instructions: [
      'Select JPEG or PNG images (up to 20 images, 10 MB per image).',
      'Arrange image order, choose page size (A4, US Letter, or Fit to Image), orientation, and fit mode.',
      'Click Create PDF to generate and download your document.',
    ],
    limitations: [
      'Only genuine JPEG and PNG files are accepted (verified by file header bytes, not filename alone).',
      'Images are embedded directly at their current resolution; high-resolution photos produce larger PDFs.',
    ],
    privacyNote: 'Images are converted locally in browser memory and are never uploaded anywhere.',
    relatedToolIds: ['pdf-merger', 'pdf-compressor', 'pdf-splitter'],
  },
  {
    id: 'word-counter',
    number: '12',
    name: 'Word Counter',
    slug: 'word-counter',
    categoryId: 'writing-language',
    description: 'Count words, characters, sentences, paragraphs, and reading time with clear counting rules.',
    longDescription: 'Analyze essays, abstracts, and assignments in real time using transparent whitespace/token rules and a 200 WPM reading estimate.',
    icon: 'FileText',
    keywords: ['word', 'count', 'essay', 'reading time', 'sentences', 'paragraphs', 'writing'],
    status: 'available',
    featured: true,
    route: '/tools/word-counter',
    instructions: [
      'Paste or type your text into the editor.',
      'View live updates for words, characters (with/without spaces), sentences, paragraphs, and estimated reading time.',
      'Adjust the words-per-minute (WPM) reading speed if desired, or copy/clear your text.',
    ],
    limitations: [
      'Word counting splits on whitespace boundaries; languages without spaces between words (e.g., Chinese, Japanese) are counted by whitespace-delimited segments.',
      'Reading time defaults to 200 words per minute and is an estimate only.',
    ],
    privacyNote: 'Text stays strictly in your current browser tab; it is not saved or sent anywhere unless you copy it.',
    relatedToolIds: ['character-counter', 'text-formatter', 'flashcard-maker'],
  },
  {
    id: 'character-counter',
    number: '13',
    name: 'Character Counter',
    slug: 'character-counter',
    categoryId: 'writing-language',
    description: 'Count characters with and without spaces, lines, words, and Unicode grapheme clusters.',
    longDescription: 'Check strict character limits for forms, bios, and academic abstracts with explicit grapheme-cluster vs UTF-16 code-unit reporting.',
    icon: 'Hash',
    keywords: ['character', 'count', 'unicode', 'emoji', 'grapheme', 'length', 'limit'],
    status: 'available',
    featured: false,
    route: '/tools/character-counter',
    instructions: [
      'Enter text and optionally set a target character limit to check remaining allowance.',
      'Inspect characters with spaces, without spaces, words, lines, and UTF-16 code units.',
      'Emoji and accented Unicode characters are counted as visual grapheme clusters by default.',
    ],
    limitations: [
      'Some older external platforms count UTF-16 code units rather than visual grapheme clusters; both counts are displayed for transparency.',
    ],
    privacyNote: 'All counting happens locally in memory with zero external requests.',
    relatedToolIds: ['word-counter', 'text-formatter', 'quiz-maker'],
  },
  {
    id: 'text-formatter',
    number: '14',
    name: 'Text Formatter',
    slug: 'text-formatter',
    categoryId: 'writing-language',
    description: 'Clean up text case, extra whitespace, duplicate blank lines, and inconsistent line breaks.',
    longDescription: 'Apply explicit, reversible text transformations without silently altering your original input.',
    icon: 'Type',
    keywords: ['text', 'format', 'uppercase', 'lowercase', 'title case', 'whitespace', 'cleanup'],
    status: 'available',
    featured: false,
    route: '/tools/text-formatter',
    instructions: [
      'Paste source text into the Input panel.',
      'Click any formatting operation (Uppercase, Lowercase, Title Case, Trim Spaces, Remove Blank Lines, Normalize Line Breaks).',
      'Inspect the Output panel, apply another operation if desired, or copy/reset.',
    ],
    limitations: [
      'Title case uses standard English minor-word capitalization heuristics and may not match every regional style guide.',
      'Does not perform AI grammar rewriting or paraphrasing.',
    ],
    privacyNote: 'Text transformations execute purely in your browser memory.',
    relatedToolIds: ['word-counter', 'character-counter', 'flashcard-maker'],
  },
  {
    id: 'flashcard-maker',
    number: '15',
    name: 'Flashcard Maker',
    slug: 'flashcard-maker',
    categoryId: 'learning-revision',
    description: 'Build study decks, flip question-answer cards, reorder items, and track self-ratings.',
    longDescription: 'Create multiple flashcard decks saved locally, study with flip-to-reveal navigation, and mark cards as Known or Needs Review.',
    icon: 'Layers',
    keywords: ['flashcards', 'revision', 'memory', 'study deck', 'active recall', 'cards'],
    status: 'available',
    featured: true,
    route: '/tools/flashcard-maker',
    instructions: [
      'Select or create a deck, then add question and answer cards.',
      'Switch to Study Mode to flip cards, step forward/backward, and rate each card as Known or Needs Review.',
      'Optionally export or import deck JSON files to back up your cards.',
    ],
    limitations: [
      'Decks are stored locally in browser IndexedDB; clearing site data removes saved decks unless exported.',
    ],
    privacyNote: 'Decks and study progress are stored locally in browser IndexedDB on your device only.',
    relatedToolIds: ['quiz-maker', 'pomodoro-timer', 'study-planner'],
  },
  {
    id: 'quiz-maker',
    number: '16',
    name: 'Quiz Maker',
    slug: 'quiz-maker',
    categoryId: 'learning-revision',
    description: 'Author multiple-choice practice quizzes and take them with transparent answer review.',
    longDescription: 'Build custom quizzes with validated options and answer keys, submit attempts, and review every question side-by-side.',
    icon: 'CheckSquare',
    keywords: ['quiz', 'mcq', 'practice test', 'multiple choice', 'exam prep', 'score'],
    status: 'available',
    featured: false,
    route: '/tools/quiz-maker',
    instructions: [
      'Create a quiz title and add questions with at least 2 answer options and 1 selected correct answer.',
      'Switch to Take Quiz to answer questions and submit for scoring.',
      'Review your exact score, unanswered warnings, and correct answers after submission.',
    ],
    limitations: [
      'Quizzes are stored locally in browser IndexedDB without online sharing or multiplayer hosting.',
    ],
    privacyNote: 'Your quizzes and scores stay locally on your device in browser IndexedDB.',
    relatedToolIds: ['flashcard-maker', 'exam-countdown', 'gpa-calculator'],
  },
  {
    id: 'budget-planner',
    number: '17',
    name: 'Budget Planner',
    slug: 'budget-planner',
    categoryId: 'student-life',
    description: 'Log student income and expenses with currency labels, category filters, and net balance.',
    longDescription: 'A straightforward personal planning ledger showing total income, expenses, and remaining balance without hidden currency assumptions.',
    icon: 'Wallet',
    keywords: ['budget', 'money', 'expenses', 'income', 'student finance', 'spending'],
    status: 'available',
    featured: false,
    route: '/tools/budget-planner',
    instructions: [
      'Choose your display currency label (changing label does not convert existing amounts).',
      'Add income or expense entries with a positive amount, category, date, and optional note.',
      'Filter entries by type, category, or month, and edit or delete records anytime.',
    ],
    limitations: [
      'This tool is a simple personal planning aid, not professional financial or tax advice.',
      'Changing the currency symbol updates display formatting only and never performs exchange-rate conversion.',
    ],
    privacyNote: 'Financial entries remain solely in your browser’s IndexedDB and are never uploaded.',
    relatedToolIds: ['attendance-tracker', 'percentage-calculator', 'study-planner'],
  },
  {
    id: 'attendance-tracker',
    number: '18',
    name: 'Attendance Tracker',
    slug: 'attendance-tracker',
    categoryId: 'student-life',
    description: 'Track attended, absent, and excused classes per course with explicit percentage rules.',
    longDescription: 'Monitor class attendance across multiple courses and choose how excused sessions count in your percentage denominator.',
    icon: 'UserCheck',
    keywords: ['attendance', 'classes', 'absent', 'excused', 'course', 'percentage'],
    status: 'available',
    featured: false,
    route: '/tools/attendance-tracker',
    instructions: [
      'Create a course with an optional target attendance percentage (e.g., 75%).',
      'Log sessions as Attended, Absent, or Excused, and select the excused-session denominator rule.',
      'Edit or remove past session records to correct mistakes and view updated totals.',
    ],
    limitations: [
      'Different institutions count excused absences differently; select the rule matching your syllabus.',
      'Attendance logs are persisted locally in browser IndexedDB on this device only.',
    ],
    privacyNote: 'All course and attendance records stay locally in browser IndexedDB on your device.',
    relatedToolIds: ['study-planner', 'gpa-calculator', 'budget-planner'],
  },
];

export function getToolBySlug(slug: string): ToolRecord | undefined {
  return TOOL_REGISTRY.find((t) => t.slug === slug);
}

export function getToolById(id: string): ToolRecord | undefined {
  return TOOL_REGISTRY.find((t) => t.id === id);
}

export function getToolsByCategory(categoryId: CategoryId): ToolRecord[] {
  return TOOL_REGISTRY.filter((t) => t.categoryId === categoryId);
}

export function getFeaturedTools(): ToolRecord[] {
  return TOOL_REGISTRY.filter((t) => t.featured);
}

export function getRelatedTools(tool: ToolRecord): ToolRecord[] {
  return tool.relatedToolIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolRecord => Boolean(t));
}

export function filterAndSortTools(
  tools: ToolRecord[],
  options: {
    query?: string;
    categoryId?: CategoryId | 'all';
    sortBy?: 'featured' | 'az' | 'za' | 'number';
  }
): ToolRecord[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const cat = options.categoryId ?? 'all';
  const sortBy = options.sortBy ?? 'number';

  const filtered = tools.filter((tool) => {
    if (cat !== 'all' && tool.categoryId !== cat) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      tool.name,
      tool.description,
      tool.longDescription,
      ...tool.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const sorted = [...filtered];
  if (sortBy === 'az') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'za') {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortBy === 'featured') {
    sorted.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.number.localeCompare(b.number);
    });
  } else {
    sorted.sort((a, b) => a.number.localeCompare(b.number));
  }

  return sorted;
}
