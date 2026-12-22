# HCI Design Justification

This document connects concrete interface decisions in Ask Without Asking to HCI principles. Every item below
describes something that **is implemented** and can be demonstrated; file references point to the code. Ideas not yet
built are listed separately in [FUTURE_IMPROVEMENTS.md](FUTURE_IMPROVEMENTS.md).

## 1. Users and design goals

| Persona | Needs | Design response |
| --- | --- | --- |
| **The Hesitant Student** — first-year, unsure whether to contact a teacher, TA or office | Certainty about *who*; reassurance; a socially safe way to ask | “Not sure” is a first-class category; recommendations explain *why* in plain words; messages are polite and never demanding; nothing is sent without the student |
| **The Student Needing Accessible Guidance** — benefits from readable text, simple steps, predictable navigation | Low cognitive load, consistency, recoverable mistakes | One topic per step, Back/Continue always in the same place, large targets, Larger-text switch, specific error messages, keyboard and screen-reader support |

The product philosophy — *students should not have to figure out how to ask before they can get help* — translates into
three measurable goals: reduce **uncertainty** (who), **effort** (how) and **discomfort** (whether to ask at all).

## 2. Nielsen’s 10 usability heuristics

### H1 — Visibility of system status

| Where | Interface element | Benefit for the student |
| --- | --- | --- |
| Questionnaire | `StepProgress`: numbered steps with completed ticks on desktop; “Step 2 of 5 · Details” with a progress bar on mobile | Always knows how far along they are and how much is left — reduces the anxiety of an open-ended form |
| Questionnaire | Screen-reader announcement “Step 3 of 5: What have you already tried?” and focus moved to the step heading | Non-visual users get the same status |
| Request page | Status pill: “Prepared — not sent” → “Copied — not sent yet” → “Opened in your email app — you press send” | Unambiguous about whether anything has been sent — the key worry of a hesitant student |
| Directory | Live result count (“3 contacts found”, “Searching…”) | Immediate feedback that the search worked |
| Everywhere | Skeleton loaders, `aria-busy`, a “Copied” toast + live announcement | No blank or frozen-looking screens |

### H2 — Match between system and the real world

| Where | Interface element | Benefit |
| --- | --- | --- |
| All copy | Student language: “What’s going on?”, “What have you already tried?”, “Who can help” rather than “Submit ticket” or “Select department” | Questions mirror how students describe problems to friends |
| Categories | Familiar university concepts: coursework, attendance, labs, exams; examples like “equipment not working during a lab” | Recognisable situations instead of org-chart names |
| Recommendation | Natural explanation: “Your issue appears to be related to laboratory equipment. A lab engineer … is likely the most appropriate first contact.” | Matches the advice a helpful senior would give |
| Message | Real email conventions — subject, “Dear Sir/Ma’am,”, context, ask, “Regards,” | Output looks like the messages students are expected to send |

### H3 — User control and freedom

| Where | Interface element | Benefit |
| --- | --- | --- |
| Questionnaire | Back button on every step; clickable completed steps in the progress bar; step in the URL so the browser Back button works | Easy to undo and revisit without losing anything |
| Review step | “Change” on every section | Correct one answer without redoing the flow |
| All flow pages | “Start over” with a confirmation dialog; “Change category” link | Clear emergency exits, protected against accidental loss |
| Request editor | Every word editable; “Restore generated version”; Standard/Short switch | The student owns the final message |
| Request editor | Nothing is ever sent automatically; `mailto:` only opens a draft | Ultimate control stays with the student |

### H4 — Consistency and standards

| Where | Interface element | Benefit |
| --- | --- | --- |
| Design system | Tokens in `client/src/index.css` (colours, radii, shadows, type scale) and shared components (`Button`, `Card`, `Field`, `Alert`, `Badge`) | Same look and behaviour everywhere; learn once |
| Navigation | Back always bottom-left, primary action always bottom-right (stacked with primary on top on mobile) | Predictable placement — important for Persona 2 |
| Forms | Every field shows **Required** or **Optional** in the same position; errors always appear below the field in the same style | No guessing |
| Platform standards | Native `<select>`, radio and checkbox inputs, native `<dialog>`, WAI-ARIA tabs and accordion patterns | Behaves the way browsers and assistive tech expect |

### H5 — Error prevention

| Where | Interface element | Benefit |
| --- | --- | --- |
| Questionnaire | Choices (radio cards, chips, course list) instead of free text wherever possible | Fewer ways to get it wrong |
| Questionnaire | Conditional questions (`showIf`) — e.g. “What does the error say?” only after “Yes, I see an error” | Irrelevant questions cannot be answered wrongly |
| Questionnaire | Future steps cannot be opened until earlier ones are valid; `?step=5` links clamp back | No half-finished requests reaching recommendations |
| Lab flow | Only lab courses are listed | Prevents an impossible combination |
| Admin flow | Hint: “Leave out ID numbers here — you can add them to the final message yourself” | Prevents oversharing personal data |
| Request editor | Confirmation before regenerate/switch length would overwrite edits; placeholder checker (“2 gaps to fill in”) before sending | Prevents losing edits and sending “[Your name]” |
| Hidden answers | Answers to questions that become hidden are cleared on Continue | Stale answers never leak into the message |

### H6 — Recognition rather than recall

| Where | Interface element | Benefit |
| --- | --- | --- |
| Category page | Cards show icon, description and a concrete example | Recognise your situation instead of recalling office names |
| Questionnaire | Course dropdown with codes *and* titles; issue-type options per category | No need to remember exact course codes |
| Review step | All answers in one place with labels | Nothing to remember from earlier steps |
| Landing / category page | “Continue where you left off — Laboratory Assistance” banner | The app remembers progress for them |
| Not-sure page | Matched words are highlighted (“Because you mentioned **oscilloscope**, **lab report**”) | Students see why a category was suggested |

### H7 — Flexibility and efficiency of use

| Where | Interface element | Benefit |
| --- | --- | --- |
| Entry points | Three routes: pick a category, describe in own words, or two quick questions; experienced students can go straight to the Directory | Novices get guidance, confident users skip it |
| Optional steps | “What have you tried?” is optional; Continue works with nothing selected | Fast path when in a hurry |
| Shortcuts | Enter on a focused category continues; Ctrl + Enter suggests categories; arrow keys move between radio cards and tabs | Efficient keyboard use |
| Output | Standard or Short message; Copy message, Copy subject, Open in email app | Fits email, LMS forums or chat |
| Deep links | Directory filters live in the URL (`/directory?category=lab&role=ta`) | Shareable, bookmarkable searches |

### H8 — Aesthetic and minimalist design

| Where | Interface element | Benefit |
| --- | --- | --- |
| Questionnaire | One card, one step, typically 2–4 questions | Small, digestible chunks |
| Visual language | Warm neutral background, one primary colour (deep indigo), one restrained accent (lavender), soft shadows, no decorative gradients beyond a single faint wash | Calm, non-intimidating tone that supports a hesitant user |
| Landing | Headline, one sentence, two CTAs, a small illustration of the three moments of the flow, then only four short sections | The purpose is clear within seconds |
| Content | Short sentences, no marketing language, no emoji | Low reading load |

### H9 — Help users recognise, diagnose and recover from errors

| Where | Interface element | Benefit |
| --- | --- | --- |
| Questionnaire | Error summary (“One answer needs your attention … Nothing you entered has been lost”), field-level messages that say what to do (“A few more words would help — at least 10 characters”), focus moved to the first invalid field, `aria-invalid` + `aria-describedby` | Errors are understandable and fixable immediately |
| Network failures | `ErrorState`: “We could not reach the help directory. Check your connection and try again.” + **Try again**, and “Your answers are saved in this tab” | No technical jargon; clear recovery |
| Missing data | Recommendation/request pages opened without answers explain what is missing and link back | No dead ends |
| Empty search | “No contacts match that search” with **Clear search and filters** and **Help me find the right person** | Two ways forward |
| Copy failure | Instructions to copy manually (Ctrl + A, Ctrl + C) | Recovery even if the clipboard is blocked |

### H10 — Help and documentation

| Where | Interface element | Benefit |
| --- | --- | --- |
| In context | Hints under questions, example placeholders (“e.g. Oscilloscope at bench 4”) and step intros (“A sentence or two is plenty”) | Help exactly where it is needed |
| FAQ page | Grouped accordion: who to contact, instructor vs TA, privacy, editing | Answers to common doubts |
| About & privacy | Plain-language privacy table, “How suggestions are made”, accessibility statement | Transparency builds trust |
| Recommendations | “Why this suggestion” box and per-contact reasons | The system explains itself |

## 3. Fitts’s Law

Fitts’s law: the time to acquire a target grows with distance and shrinks with target size. Applied as follows:

| Element | Decision |
| --- | --- |
| Primary CTAs (“Find help”, “Continue”, “Find the right contact”, “Copy message”) | `size="lg"`: 56 px tall, generous horizontal padding; full width on phones |
| Back / Continue | Fixed positions at the bottom of every step; on mobile stacked full-width with **Continue on top** (closest to the thumb after answering) |
| Category cards | Whole card (≈ 190 px tall) is the click target, not just the title or a small radio |
| Category page | Sticky action bar keeps “Continue” within reach without scrolling back down |
| Answer options | Radio and checkbox options are full-width/large “cards” and “chips” (≥ 48–52 px tall) instead of 16 px native dots |
| All interactive elements | Minimum 40 px height for buttons and nav links (WCAG 2.5.8 requires 24 px); automated e2e check reports any target under 24 px — none found at 360–1440 px |
| Request page | Copy / Open email stacked together in the sidebar next to the message, so the final action is close to where the student finishes reading |

## 4. Cognitive load

| Technique | Implementation |
| --- | --- |
| Progressive disclosure | 4 short steps + review; conditional questions; course “not listed” input appears only when needed; Not-sure decision tree shows question 2 only after question 1 |
| Minimal questions | Each category asks only what its message needs (e.g. technical asks about error messages; lab asks whether it blocks the experiment). No personal details are ever required |
| Familiar language | Plain English, second person, no jargon or acronyms without context |
| Visual hierarchy | One `h1` per page, consistent eyebrow → title → intro pattern, a single primary button per view |
| Predictable navigation | Same header on every page; same step layout; browser Back works |
| Contextual guidance | Hints and examples inline rather than in separate help pages |
| Offloading | The request builder does the hardest part — writing a formal message — from answers the student already gave |

## 5. Feedback

| Action | Feedback |
| --- | --- |
| Category selection | Card border + ring + filled icon + tick; footer bar shows “Selected: …” |
| Answer selection | Option card changes border, background and indicator immediately (`:has(:checked)`) |
| Validation | Inline on blur (`mode: onTouched`), then live on change; summary on submit |
| Step change | Progress bar animates, heading receives focus, live announcement |
| Recommendations | Explanation box + reasons; announcement of the suggested contact |
| Message generation | Message appears populated; “Edited by you” marker after edits |
| Copy | Toast, live announcement, status pill changes to “Copied — not sent yet” |

## 6. Accessibility (WCAG 2.2 AA)

| Criterion | Implementation |
| --- | --- |
| 1.3.1 Info and relationships | Semantic landmarks (`header`, `nav`, `main`, `footer`), fieldsets/legends for groups, `dl` for details, table with caption and scoped headers |
| 1.4.3 Contrast | Token pairs chosen ≥ 4.5:1 (e.g. ink #161B33 on paper 16.8:1; subtle text #5F6580 5.6:1) |
| 1.4.4 / 1.4.10 Resize & reflow | rem-based sizing; “Larger text” scales the whole UI; no horizontal scrolling at 360 px (verified by e2e) |
| 2.1.1 Keyboard | Everything operable by keyboard; arrow keys in radio groups and tabs; Esc closes menu/dialog |
| 2.3.3 / motion | Animations are subtle and disabled under `prefers-reduced-motion` |
| 2.4.1 Bypass blocks | “Skip to main content” link (first tab stop — verified by e2e) |
| 2.4.2 Page titled | `usePageTitle` sets a unique title per page and step |
| 2.4.3 Focus order / 2.4.7 Focus visible | Logical DOM order; 3 px indigo focus outline everywhere; focus moved to new content on navigation |
| 2.5.8 Target size | ≥ 40 px controls |
| 3.3.1–3.3.3 Errors | Required/Optional labels, specific messages, suggestions, error summary |
| 4.1.2 / 4.1.3 Name, role, value; status messages | Native controls; `aria-pressed`, `aria-expanded`, `aria-current="step"`; a polite live region for status messages |

## 7. Privacy as a usability property

For hesitant students, fear of being judged or exposed is itself a barrier. Privacy decisions therefore serve UX:

- No account, CMS ID, phone or email required.
- Free text never leaves the browser; the API rejects free-text fields (`.strict()` schema).
- `sessionStorage` (cleared when the tab closes) rather than `localStorage` or a server for drafts.
- Fonts bundled locally — no third-party requests.
- Optional usage logging is **off by default**, and even when enabled it is opt-in per student and limited to category,
  issue type and contact id.
- No anonymous submissions to offices are offered, and the app never contacts anyone on the student’s behalf.

## 8. Honest data

To avoid misleading students, every directory entry carries a visible verification badge; demo emails use the reserved
`.invalid` domain and are never pre-filled as recipients; the footer and About page state that this is not an official
NUST service.
