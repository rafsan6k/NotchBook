# Wafflekit — Security Summary

**Reviewed Files**: 48
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Input Grammar Validation | `src/lib/tools/calculator.ts` | 62-97 | Empty parentheses `()`, consecutive unary `+` operators (`2++3`), and double negative `--` prefixes were accepted or produced confusing syntax handling during expression parsing. | Medium | Fixed | Added strict expression grammar validation rejecting empty parentheses, invalid unary `+` sequences after operators, and `--` sequences with clear syntax errors while executing strictly inside a custom AST tokenizer/evaluator without `eval` or `Function`. |
| Uploaded File Verification | `src/lib/tools/pdfUtils.ts` & `src/features/pdf/ImageToPdfTool.tsx` | 22-48 | Relying only on filename extensions allowed non-PDF/non-image payloads to pass pre-selection checks; additionally object URLs risked premature revocation on list updates. | Medium | Fixed | Enforced binary magic-header inspection (`%PDF-`, JPEG `FF D8 FF`, PNG `89 50 4E 47`) plus file-size/dimension caps and deferred preview object-URL cleanup to component unmount (`imagesRef`). |
| Destructive Action & Date Guards | `src/features/learning/QuizMakerTool.tsx` & `src/features/student-life/AttendanceTrackerTool.tsx` | 307-333, 87-100 | Deleting quizzes or courses triggered immediately on click without confirmation, and browser HTML5 constraints bypassed explicit error feedback on invalid attendance dates. | Low | Fixed | Added two-step inline confirmation before deleting quizzes or courses, `noValidate` with explicit calendar `YYYY-MM-DD` validation, and full validation error messages via `role="alert"`. |
| Local State Synchronization on Data Wipe | `src/context/AppStateContext.tsx` & `src/pages/PrivacyPage.tsx` | 89-93 | Clearing stored tool data on the Privacy page cleared `localStorage` but left active favorites/recents state in React memory until reload. | Low | Fixed | Added `clearLocalToolState()` invoked alongside `localStorage` wipe so in-memory favorites and recent tool history clear immediately. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Zero Unsafe Code Execution | `src/lib/tools/calculator.ts` | Mathematical expressions are tokenized, parsed via recursive descent, and evaluated strictly over numeric nodes; `eval`, `new Function`, and arbitrary property access are absent. |
| Safe Rendering & No HTML Injection | `src/**`, `index.html` | User text (notes, flashcards, quizzes, formatted essays, task names) is rendered via React JSX text bindings with zero `dangerouslySetInnerHTML`, `innerHTML`, or `document.write` sinks. |
| Client-Only Processing & Secrets Boundary | `src/**`, `.env.example` | All 18 utilities (including PDF merging, splitting, optimization, and image-to-PDF conversion) run locally in browser memory; zero server secrets or API credentials appear in client code or bundles. |
| Resilient Local Storage Parsing | `src/lib/storage.ts`, `src/features/learning/FlashcardMakerTool.tsx` | `safeReadJSON` wraps `JSON.parse` in error handlers and schema checks so corrupted `localStorage` values or malformed imported deck JSON files fall back safely with clear messages. |

## PoC Verification

### Scientific Calculator Non-Arbitrary Expression & Malformed Syntax Handling

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe expression handling & grammar bypass |
| Impact | Medium |
| Affected File | `src/lib/tools/calculator.ts:62` |
| Test Scenario | Submitted `process.exit(1)`, `()`, and `2++3` into the Scientific Calculator workspace |

#### How It Was Fixed
Expressions are parsed through a dedicated allowlisted tokenizer (`TOKEN_REGEX`) that accepts only numeric literals, mathematical constants (`pi`, `e`), arithmetic operators, parentheses, and a fixed map of math functions (`sin`, `cos`, `tan`, `log`, `ln`, `sqrt`, `abs`, etc.), while explicit syntax checks reject empty parentheses `()` and repeated unary operators (`2++3`, `--3`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Test inputs enter `evaluateScientificExpression(rawInput, angleMode)` in `src/lib/tools/calculator.ts` | Input reaches custom tokenizer |
| 2 | `process.exit(1)` fails identifier lookup (`Unknown function or symbol: "process"`), while `()` and `2++3` trigger grammar error checks at `src/lib/tools/calculator.ts:68-108` | Rejected cleanly before evaluation |
| 3 | Calculator UI displays `<p role="alert">` with plain error text and preserves user input | **Handled Safely** |

#### Conclusion
**Fix Verified** — Neither arbitrary code tokens nor malformed operator combinations can execute or crash the calculator workspace.

---

### Binary Magic-Byte Validation for PDF & Image Uploads

#### Summary
| Field | Value |
|---|---|
| Issue Type | Extension-only upload spoofing (`corrupt.pdf`, `fake.png`) |
| Impact | Medium |
| Affected File | `src/lib/tools/pdfUtils.ts:22` |
| Test Scenario | Uploaded a plain text file renamed `corrupt.pdf` to PDF Merger and a non-PNG payload renamed `fake.png` to Image to PDF |

#### How It Was Fixed
Before processing or embedding, `inspectPdfBytes` verifies the `%PDF-` signature and parses pages cleanly via `pdf-lib` (catching encrypted or corrupt structures), and `ImageToPdfTool` checks binary JPEG/PNG magic headers plus byte limits and dimension bounds.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `corrupt.pdf` and `fake.png` are selected in `<input type="file">` handlers | Bytes read into `Uint8Array` in memory |
| 2 | `inspectPdfBytes` (`pdfUtils.ts`) and magic-header validation (`ImageToPdfTool.tsx`) inspect file header signatures | Mismatched headers detected immediately |
| 3 | Files are rejected with clear error messages (`"corrupt.pdf" does not have a valid PDF file header.` / `"fake.png" does not match a valid PNG image signature.`) | **Handled Safely** |

#### Conclusion
**Fix Verified** — Spoofed file extensions cannot enter PDF assembly or image embedding pipelines.
