# Usability Testing Plan and Evaluation Kit

> **Status: not yet conducted.** This document is a ready-to-use kit. It contains **no participant data, times, SUS
> scores or findings** — those must come from real sessions. Do not fill the templates with invented values.

The proposal requires testing with **at least five real users**. The kit below covers recruitment, session script,
five tasks, observation logging, the System Usability Scale (SUS), scoring and reporting.

## 1. Goals and questions

1. Can students find the right contact for common problems **without prior knowledge** of university structure?
2. Can they produce a request they would be comfortable sending, and edit/copy it?
3. Where do they hesitate, misunderstand or make errors?
4. How usable do they rate the system overall (SUS)?

## 2. Participants

- **Minimum 5**, ideally 5–8 NUST SEECS undergraduates.
- Aim for a mix: at least 2 first-year students (Persona 1), and at least 1 participant who prefers larger text,
  uses a screen reader or keyboard, or reports finding formal emails difficult (Persona 2).
- Participants should **not** be members of the project team.
- Record only a participant ID (P01…), year of study and relevant self-reported characteristics. No names or CMS IDs.

## 3. Ethics and consent (read aloud)

> “We are testing the app, not you. There are no wrong answers. Please think aloud as you go. You can stop at any time.
> We will take notes and time the tasks, but we will not record your name. Everything you type is practice — the app
> never sends any message.”

Obtain verbal or written consent before starting. If screen or audio recording is used, ask separately.

## 4. Setup

- Laptop with the app running in demo mode (`npm run build && SERVE_CLIENT=true DATA_MODE=demo npm start`) and, if
  possible, a phone on the same network for one task.
- Start each session in a fresh private window (so no previous progress is shown).
- Stopwatch, observation sheet (`docs/templates/task-observations.csv`), SUS sheet (`docs/templates/sus-responses.csv`).
- Roles: one **facilitator** (reads tasks, does not help unless the participant is stuck for 2+ minutes) and one
  **note-taker**.

## 5. Tasks

Read each scenario aloud and hand it over on a card. Start timing when the participant starts; stop at the success
criterion or when they give up.

| ID | Scenario (read to participant) | Success criterion |
| --- | --- | --- |
| **T1** | “You don’t understand part of your Data Structures assignment and you’re not sure who to ask. Find out who you should contact first.” | Reaches the recommendations page with the CS-250 TA (or instructor) shown, and can say who it is |
| **T2** | “During your Digital Logic Design lab the oscilloscope isn’t working. Find who can help.” | Reaches a recommendation showing the electronics lab engineer |
| **T3** | “You need more time for a Data Structures assignment because you were ill. Prepare a message to your instructor.” | Request page open with the CS-250 instructor selected and a message mentioning the extension |
| **T4** | “Change the message so it ends with your own name, then copy it so you could paste it into an email.” | Name appears in the message and the status shows “Copied — not sent yet” |
| **T5** | “You need an official letter (for example a transcript). Find which office handles that.” | Finds the Academic Office (via directory search, filters or guided flow) |

Optional exploratory prompt (not timed): “Show me how you would find out whether the app shares your information.”

### Metrics per task

| Metric | How to record |
| --- | --- |
| Completion status | `completed` / `completed with help` / `not completed` |
| Time on task | seconds |
| Errors | count of wrong paths: wrong category chosen and later corrected, validation errors triggered, wrong contact chosen, Back used to correct something |
| Observed difficulties | short notes: hesitations > 5 s, confusion, misread labels |
| Participant feedback | quotes from think-aloud |
| Suggested improvements | note-taker’s and participant’s suggestions |

## 6. Observation template

`docs/templates/task-observations.csv` (pre-filled with P01–P05 × T1–T5 rows):

| Participant ID | Task | Completion status | Time (s) | Errors | Observed difficulties | Participant feedback | Suggested improvements |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P01 | T1 | | | | | | |
| … | … | | | | | | |

## 7. System Usability Scale (SUS)

Give the questionnaire **after all tasks**, before the debrief. Each item uses a 5-point scale:
1 = Strongly disagree, 2 = Disagree, 3 = Neutral, 4 = Agree, 5 = Strongly agree. Ask participants to answer quickly and
to mark the centre point if unsure. (Standard wording, Brooke 1996, with “system” = Ask Without Asking.)

1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to be able to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

### Scoring (implemented in `server/src/lib/sus.ts`, tested in `server/tests/sus.test.ts`)

- Odd items (1, 3, 5, 7, 9): contribution = response − 1
- Even items (2, 4, 6, 8, 10): contribution = 5 − response
- SUS = (sum of the 10 contributions) × 2.5 → 0–100

Worked example (illustration of the arithmetic only, **not** a participant): responses 4,2,4,1,5,2,4,2,3,1 →
odd (3+3+4+3+2 = 15) + even (3+4+3+3+4 = 17) = 32 × 2.5 = **80**.

Enter responses in `docs/templates/sus-responses.csv`, then run from the repository root:

```bash
npm run sus -- ../docs/templates/sus-responses.csv
```

It prints each participant’s score and the mean, median, standard deviation and range.

### Interpreting SUS

| Score | Common interpretation (Bangor et al., 2009; Sauro, 2011) |
| --- | --- |
| ≥ 85 | Excellent |
| 72 – 84 | Good |
| 68 – 71 | OK — around the average of ~68 |
| 51 – 67 | Poor / below average |
| ≤ 50 | Serious usability problems |

Notes: SUS is not a percentage; with n = 5 report the mean *and* range and avoid strong claims; individual item
answers are not meaningful on their own; always pair the score with the qualitative findings.

## 8. Debrief questions

1. What was the easiest part? What was the most confusing part?
2. Did the suggested contact make sense to you? Why / why not?
3. Would you send the generated message as it is? What would you change?
4. Did anything make you feel uncomfortable or unsure about your privacy?
5. Is there anything you expected the app to do that it didn’t?

## 9. Results summary template

Copy this section into the report **after** the sessions.

```
### Participants
n = __ (first-year: __, other years: __; accessibility needs reported: __)

### Task results
| Task | Completed | With help | Not completed | Mean time (s) | Median time (s) | Total errors |
| T1   |           |           |               |               |                 |              |
| T2   |           |           |               |               |                 |              |
| T3   |           |           |               |               |                 |              |
| T4   |           |           |               |               |                 |              |
| T5   |           |           |               |               |                 |              |

### SUS
Individual scores: __ ; Mean __ ; Median __ ; SD __ ; Range __–__ ; Interpretation: __

### Key findings (ordered by severity)
| # | Finding | Evidence (participants, task) | Severity (0–4) | Heuristic affected | Proposed fix |

### What worked well
- …

### Changes made after testing
- …
```

### How to interpret the findings

- **Task success rate** below ~80% on any task signals a navigation or labelling problem in that path.
- **Errors**: look for *patterns* (e.g. three participants choosing the wrong category) rather than single slips.
- **Time**: compare tasks with each other; very long times with eventual success suggest hesitation or unclear wording.
- **Severity rating** (Nielsen): 0 none, 1 cosmetic, 2 minor, 3 major, 4 catastrophe — based on frequency, impact
  and persistence. Fix 3s and 4s before the final demonstration.
- Map each finding to a heuristic from [HCI_DESIGN_JUSTIFICATION.md](HCI_DESIGN_JUSTIFICATION.md) to explain *why*
  it is a problem and justify the fix.
