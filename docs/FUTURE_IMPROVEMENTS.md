# Future Improvements

Everything below is **not implemented**. It is a prioritised list for future iterations, informed by known limitations
and by what the usability study is likely to probe.

## High priority

1. **Verified directory.** Work with the relevant offices (with their permission) to replace sample entries with
   verified contacts, record the source and date of verification, and add a “last checked” field. Only then pre-fill
   recipients in email links.
2. **Act on usability findings.** Run the sessions in [USABILITY_TESTING.md](USABILITY_TESTING.md) with at least five
   students, fix severity-3/4 issues, and re-test.
3. **Manual assistive-technology audit.** Full passes with NVDA + Firefox, VoiceOver + Safari (macOS and iOS) and
   TalkBack, plus 200% / 400% zoom checks, recorded against WCAG 2.2 AA.
4. **Real course catalogue.** Import the current semester’s course list (codes, titles, lab flags) from an official
   source instead of the sample list.

## Medium priority

5. **Urdu and Roman-Urdu support** for the interface and the keyword matcher (e.g. “lab ka equipment kharab hai”).
6. **Admin interface** for staff or the project team to maintain contacts, FAQs and keywords, with authentication
   for editors only (students would still not need accounts).
7. **Message tone options** beyond Standard/Short — for example “very formal” for administrative offices — and
   templates for follow-up messages (“I am following up on my earlier email…”).
8. **Channel-specific formats**: an LMS-forum variant (no greeting/sign-off) and a WhatsApp-length variant.
9. **Dark mode** using the existing token system.
10. **Offline/PWA mode** so the finder works on weak campus connections (categories and contacts cached).

## Exploratory

11. **Optional on-device language model** to smooth phrasing, strictly as an opt-in that never sends text off the
    device, with the rule-based generator kept as the default and fallback.
12. **Better matching** for the “describe it” option: stemming, synonyms and typo tolerance, still transparent about
    which words matched.
13. **Aggregate, privacy-preserving insights** for departments (e.g. “many students ask about lab software in week
    3”), only from the opt-in anonymous logs and only with institutional approval.
14. **Escalation guidance**: if a student reports no reply after N days, suggest the next contact in the chain with a
    polite follow-up draft.

## Engineering

- End-to-end tests in CI (GitHub Actions) with the Playwright journeys and the MongoDB suite.
- Automated axe-core accessibility checks in the e2e run.
- Rate limiting on the API for public deployment.
- Content-Security-Policy tuned for the chosen hosting setup.
