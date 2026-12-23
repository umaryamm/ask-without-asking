/**
 * End-to-end journeys for Ask Without Asking (Playwright, Chromium).
 *
 *   1. Start the app:      npm run build && SERVE_CLIENT=true DATA_MODE=demo npm start
 *   2. Run the journeys:   npm run test:e2e            (BASE_URL defaults to http://localhost:4000)
 *
 * Screenshots are written to e2e/screenshots/ for visual review.
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL ?? 'http://localhost:4000';
const SHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const results = [];
let failures = 0;

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function journey(name, fn, browser, { allowNetworkErrors = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // Journeys that deliberately simulate a network failure expect the browser to log it.
    if (allowNetworkErrors && /Failed to load resource/.test(m.text())) return;
    consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  const started = Date.now();
  try {
    await fn(page);
    assert(consoleErrors.length === 0, `no console errors (got: ${consoleErrors.join(' | ')})`);
    results.push({ name, ok: true, ms: Date.now() - started });
  } catch (err) {
    failures++;
    results.push({ name, ok: false, error: err.message.split('\n')[0] });
    await page.screenshot({ path: path.join(SHOTS, `FAIL-${name.replace(/\W+/g, '-')}.png`), fullPage: true }).catch(() => {});
  } finally {
    await context.close();
  }
}

const cont = (page) => page.getByRole('button', { name: /^(Continue|Review answers)$/ }).click();

async function fillCoursework(page) {
  await page.goto(`${BASE}/find-help`);
  await page.getByText('Coursework & Assignments').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel(/Which course is this regarding/).selectOption('CS-250');
  await page.getByText('Understanding a concept or topic').click();
  await cont(page);
}

// ---------------------------------------------------------------- journeys

const J1 = async (page) => {
  await page.goto(BASE);
  await page.getByRole('link', { name: 'Find help' }).first().click();
  await page.getByText('Other / Not Sure').click();
  await page.getByRole('button', { name: 'Help me figure it out' }).click();
  await page.waitForURL('**/find-help/not-sure');

  // Path A: describe in own words
  await page.getByRole('button', { name: 'Suggest a category' }).click();
  await page.getByText('Please write a few words first').waitFor(); // validation for empty input
  await page.getByLabel('What is going on?').fill('I was marked absent in my DSA class even though I attended');
  await page.getByRole('button', { name: 'Suggest a category' }).click();
  await page.getByText('Suggested matches').waitFor();
  const best = page.locator('mark').first();
  assert((await best.textContent()).length > 0, 'matched words are highlighted');
  await page.screenshot({ path: path.join(SHOTS, 'j1-not-sure-describe.png'), fullPage: true });

  // Path B: two quick questions also works
  await page.getByRole('tab', { name: 'Answer two quick questions' }).click();
  await page.getByText('No', { exact: true }).click();
  await page.getByText('Something is not working').click();
  await page.getByText(/This sounds like/).waitFor();
  assert(await page.getByText('Technical & IT Issues').isVisible(), 'tree suggests technical');

  // Back to the description path and continue with the best match
  await page.getByRole('tab', { name: 'Describe it in my own words' }).click();
  await page.getByLabel('What is going on?').fill('I was marked absent in my DSA class even though I attended');
  await page.getByRole('button', { name: 'Suggest a category' }).click();
  await page.getByRole('button', { name: /Continue with Attendance/ }).click();
  await page.waitForURL('**/find-help/attendance?step=1');

  await page.getByText('My attendance record looks wrong').click();
  await page.getByLabel(/Which course is affected/).selectOption('CS-250');
  await cont(page);
  await page.getByLabel(/Which date/).fill('3 and 5 March');
  await page.getByLabel(/Briefly, what happened/).fill('I attended both classes but was marked absent on the portal.');
  await cont(page);
  await page.getByText('Checked my attendance on the student portal').click();
  await cont(page);
  await page.getByText('Review or correct my attendance record').click();
  await cont(page);
  await page.getByRole('heading', { name: 'Review your answers' }).waitFor();
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByText('Best first contact').waitFor();
  const primary = await page.locator('h2').filter({ hasText: 'Data Structures' }).first().textContent();
  assert(/Course Instructor/.test(primary), `attendance record → course instructor (got "${primary}")`);
  assert(await page.getByText('Why this suggestion').isVisible(), 'explanation shown');
  await page.screenshot({ path: path.join(SHOTS, 'j1-recommendations.png'), fullPage: true });
};

const J2 = async (page) => {
  await fillCoursework(page);
  await page.getByLabel(/Which assignment/).fill('Assignment 2 — Linked lists');
  await page.getByLabel(/What part are you struggling with/).fill('I am not sure how the recursive insert should handle an empty list');
  await page.getByLabel(/particular concept/).fill('recursion');
  await cont(page);
  await page.getByText('Reviewed the lecture slides or notes').click();
  await page.getByText('Already discussed it with the TA').click();
  await cont(page);
  await page.getByText('A short meeting or office-hours slot').click();
  await cont(page);
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByText('Best first contact').waitFor();
  // Choose the instructor from the alternatives
  const alt = page.locator('li').filter({ hasText: 'Course Instructor' }).filter({ hasText: 'Data Structures' });
  await alt.getByRole('button', { name: 'Prepare request for this contact' }).click();
  await page.waitForURL('**/request');
  const body = page.getByLabel('Message', { exact: true });
  const text = await body.inputValue();
  assert(text.includes('Assignment 2'), 'body mentions the assignment');
  assert(text.includes('recursion'), 'body mentions the concept');
  assert(text.includes('discussed it with the TA'), 'body mentions talking to TA');
  assert(text.includes('during your office hours'), 'instructor variant asks for office hours');
  assert((await page.getByLabel('Subject').inputValue()).startsWith('Request for a short meeting'), 'subject reflects support type');
  assert(await page.getByText('Prepared — not sent').isVisible(), 'not-sent status visible');
  assert(await page.getByText(/2 gaps to fill in/).isVisible(), 'placeholders flagged');

  // Copying with gaps left asks first
  await page.getByRole('button', { name: 'Copy message' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Fill in the gaps' }).click();
  await page.waitForFunction(() => document.activeElement?.id === 'sig-name');

  // Sign-off fills placeholders
  await page.getByLabel('Your name').fill('Test Student');
  await page.getByLabel('Class and section').fill('BSCS-14 A');
  await page.getByText('No gaps left to fill in.').waitFor();
  // Edit, copy, regenerate
  await body.fill((await body.inputValue()).replace('Thank you for your time and assistance.', 'Thank you very much for your time.'));
  await page.getByText('Edited by you').waitFor();
  await page.getByRole('button', { name: 'Copy message' }).click();
  await page.getByText('Copied — not sent yet').waitFor();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert(clip.includes('Thank you very much for your time.'), 'clipboard holds the edited message');
  await page.screenshot({ path: path.join(SHOTS, 'j2-request-editor.png'), fullPage: true });
  await page.getByRole('button', { name: 'Regenerate' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Replace my edits' }).click();
  assert((await body.inputValue()).includes('Thank you for your time and assistance.'), 'regenerate restores generated text');
  // Short version
  await page.getByRole('radio', { name: 'Short' }).click();
  assert(!(await body.inputValue()).includes('I hope you are doing well'), 'short version is shorter');
};

const J3 = async (page) => {
  await page.goto(`${BASE}/find-help?category=lab`);
  await page.getByRole('button', { name: 'Continue' }).click();
  const options = await page.getByLabel(/Which lab or course/).locator('option').allTextContents();
  assert(!options.some((o) => o.includes('Linear Algebra')), 'only lab courses offered');
  await page.getByLabel(/Which lab or course/).selectOption('EE-221');
  await page.getByText('Understanding the experiment or procedure').click();
  await cont(page);
  await page.getByLabel(/Which lab or experiment/).fill('Lab 6 — Counters');
  await page.getByLabel('What is happening?').fill('I do not understand how to wire the JK flip-flops for the mod-6 counter');
  await page.getByRole('group', { name: /stop you from completing/ }).getByText('Yes').click();
  await cont(page);
  await page.getByText('Followed the lab manual steps again').click();
  await cont(page);
  await page.getByText('Help understanding the procedure').click();
  await cont(page);
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByText('Best first contact').waitFor();
  const card = page.locator('h2').filter({ hasText: 'Digital Logic Design' }).first();
  assert(/Teaching Assistant/.test(await card.textContent()), 'lab experiment → TA');
  await page.getByRole('button', { name: 'Prepare my request' }).click();
  const text = await page.getByLabel('Message', { exact: true }).inputValue();
  assert(text.includes('Lab 6 — Counters'), 'lab task in message');
  assert(text.includes('preventing me from completing the experiment'), 'blocking flag in message');
};

const J4 = async (page) => {
  await page.goto(`${BASE}/find-help?category=technical`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByText('Campus Wi-Fi or network').click();
  await page.getByLabel(/What system or software/).fill('Campus Wi-Fi in the library');
  await cont(page);
  await page.getByLabel(/What exactly happens/).fill('My laptop connects but no websites load');
  await page.getByRole('group', { name: /error message/ }).getByText('Yes').click();
  await page.getByLabel('What does the error say?').fill('DNS_PROBE_FINISHED_NO_INTERNET');
  await cont(page);
  await cont(page); // nothing tried — optional step
  await page.getByText('Fix the problem for me').click();
  await cont(page);
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByText('Best first contact').waitFor();
  assert(await page.locator('h2', { hasText: 'IT Help Desk' }).isVisible(), 'technical → IT help desk');
  await page.getByRole('button', { name: 'Prepare my request' }).click();
  const text = await page.getByLabel('Message', { exact: true }).inputValue();
  assert(text.startsWith('Dear IT Support Team,'), 'IT greeting');
  assert(text.includes('DNS_PROBE_FINISHED_NO_INTERNET'), 'error message quoted');
  const href = await page.getByRole('link', { name: 'Open in my email app' }).getAttribute('href');
  assert(href.startsWith('mailto:?subject=Request%20for%20assistance'), `mailto has no demo recipient and encoded subject (${href.slice(0, 60)})`);
  assert(href.includes('%0D%0A'), 'mailto uses CRLF line breaks');
};

const J5 = async (page) => {
  await page.goto(`${BASE}/directory`);
  await page.getByText(/contacts found/).waitFor();
  await page.getByLabel('Search').fill('transcript');
  await page.getByText(/1 contact found|\d+ contacts found/).waitFor();
  await page.waitForFunction(() => location.search.includes('q=transcript'));
  await page.locator('h3', { hasText: 'Undergraduate Academic Office' }).waitFor();
  await page.getByLabel('Search').fill('');
  await page.getByRole('button', { name: 'Exams', exact: true }).click();
  await page.locator('h3', { hasText: 'Examinations Office' }).waitFor();
  await page.getByLabel('Type of contact').selectOption('it-support');
  await page.getByText('No contacts match that search').waitFor(); // exams + IT = empty state
  await page.screenshot({ path: path.join(SHOTS, 'j5-directory-empty.png'), fullPage: true });
  await page.getByRole('button', { name: 'Clear search and filters' }).first().click();
  await page.getByText(/3\d contacts found/).waitFor();
};

const J6 = async (page) => {
  await fillCoursework(page);
  // Submit step 2 with nothing → error, nothing lost
  await cont(page);
  await page.getByText('One answer needs your attention').waitFor();
  assert(await page.getByText(/A few more words would help/).isVisible(), 'field error visible');
  const focused = await page.evaluate(() => document.activeElement?.id);
  assert(focused === 'q-details', `focus moved to the invalid field (got ${focused})`);
  await page.getByLabel(/What part are you struggling with/).fill('Question 3 recursion part');
  await page.getByLabel(/Which assignment/).fill('Assignment 2');
  // Go back, change the course, and come forward again
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByLabel(/Which course is this regarding/).selectOption('CS-212');
  await cont(page);
  assert((await page.getByLabel(/What part are you struggling with/).inputValue()) === 'Question 3 recursion part', 'details preserved after going back');
  await cont(page);
  await cont(page);
  await page.getByText('An explanation or clarification').click();
  await cont(page);
  // Edit from the review screen
  await page.getByRole('button', { name: /Change\s+The basics/ }).click();
  await page.waitForURL('**step=1');
  await page.getByText('Assignment instructions or requirements').click();
  await cont(page);
  await page.goto(`${BASE}/find-help/coursework?step=5`);
  await page.getByText('Object Oriented Programming').waitFor();
  await page.getByText('Assignment instructions or requirements').waitFor();
  // Refresh keeps progress (sessionStorage)
  await page.reload();
  await page.getByText('Assignment instructions or requirements').waitFor();
  // Jumping ahead without answers is prevented
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`${BASE}/find-help/coursework?step=5`);
  await page.waitForURL('**step=1');
};

// Fixes for the problems first found in the prototype
const J7 = async (page) => {
  // A contact chosen in the directory is kept
  await page.goto(`${BASE}/directory?q=wifi`);
  const button = page.getByRole('button', { name: /^Prepare a request for/ }).first();
  const name = (await button.getAttribute('aria-label')).replace('Prepare a request for ', '');
  await button.click();
  await page.getByText(`Preparing a request for ${name}`).waitFor();
  await page.getByRole('heading', { level: 1, name: 'What is not working?' }).waitFor();
  await page.getByText('Campus Wi-Fi or network').click();
  await page.getByLabel(/What system or software/).fill('Campus Wi-Fi');
  await cont(page);
  await page.getByLabel(/What exactly happens/).fill('It connects but no websites load');
  await page.getByRole('group', { name: /error message/ }).getByText('No').click();
  await cont(page);
  await cont(page);
  await page.getByText('Fix the problem for me').click();
  await cont(page);
  await page.getByRole('button', { name: 'Prepare my request' }).click();
  await page.waitForURL('**/find-help/technical/request');
  await page.getByText(name).first().waitFor();

  // A course contact is dropped when the student picks another course
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`${BASE}/directory?q=CS-250&category=coursework`);
  await page.getByRole('button', { name: /^Prepare a request for/ }).first().click();
  const course = page.getByLabel(/Which course is this regarding/);
  assert((await course.inputValue()) === 'CS-250', 'course filled in from the contact');
  await course.selectOption('CS-212');
  await page.getByText('Understanding a concept or topic').click();
  await cont(page);
  await page.getByLabel(/What part are you struggling with/).fill('Question 3 recursion part');
  await cont(page);
  await cont(page);
  await page.getByLabel(/deadline coming up/).fill('2027-01-08');
  await page.getByText(/You chose Friday,? 8 January 2027/).waitFor();
  await page.getByText('An explanation or clarification').click();
  await cont(page);
  await page.getByText('does not cover the course you chose').waitFor();
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByText('Best first contact').waitFor();

  // Urgent help on the support category
  await page.goto(`${BASE}/find-help/general?step=1`);
  await page.getByText('In danger, or need help right now?').waitFor();

  // Roman Urdu
  await page.goto(`${BASE}/find-help/not-sure`);
  await page.getByLabel('What is going on?').fill('meri hazri ghalat lagi hai');
  await page.getByRole('button', { name: 'Suggest a category' }).click();
  await page.getByRole('button', { name: /Continue with Attendance/ }).waitFor();

  // A common spelling mistake
  await page.getByLabel('What is going on?').fill('meri attendence kam hai');
  await page.getByRole('button', { name: 'Suggest a category' }).click();
  await page.locator('mark', { hasText: 'attendance' }).waitFor();

  // Privacy facts are readable on a phone
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${BASE}/about#privacy`);
  await page.locator('dt', { hasText: 'Sent anywhere?' }).first().waitFor(); // visible as cards, not a cut-off table
};

// Fixes for the problems found only on the website
const J8 = async (page) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${BASE}/directory?q=zzzz`);
  const help = page.getByText(/Try a shorter or different word/);
  await help.waitFor();
  const box = await help.boundingBox();
  assert(box.y + box.height <= 800, `no-match help is visible without scrolling (bottom ${Math.round(box.y + box.height)})`);
  await page.goto(`${BASE}/about#privacy`);
  await page.waitForFunction(() => { const t = document.getElementById('privacy')?.getBoundingClientRect().top; return t !== undefined && t >= 60 && t < 300; });
  await page.goto(`${BASE}/find-help?category=lab`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel(/Which lab or course/).selectOption('EE-221');
  await page.getByText('Equipment or hardware').click();
  await cont(page);
  await page.getByLabel(/Which equipment/).fill('Oscilloscope at bench 4');
  await page.getByLabel('What is happening?').fill('Channel 2 shows no signal');
  await page.getByRole('group', { name: /stop you from completing/ }).getByText('Yes').click();
  await cont(page);
  await cont(page);
  assert((await page.getByText('Optional.', { exact: true }).count()) === 0, 'Optional is said once');
  await page.getByText('Get the equipment or software fixed').click();
  await cont(page);
  await page.getByRole('button', { name: 'Find the right contact' }).click();
  await page.getByRole('button', { name: 'Prepare my request' }).click();
  const body = page.getByLabel('Message', { exact: true });
  assert((await body.inputValue()).includes('a problem with the oscilloscope at bench 4.'), 'equipment reads naturally');
  const hidden = await body.evaluate((el) => el.scrollHeight - el.clientHeight);
  assert(hidden <= 1, `whole message visible (${hidden}px hidden)`);
  await page.getByLabel('Your name').fill('Test Student');
  await page.getByLabel('Class and section').fill('BSCS-14 A');
  await page.getByRole('button', { name: 'Copy message' }).click();
  await page.getByRole('button', { name: 'Message copied' }).waitFor();
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(`${BASE}/find-help/not-sure`);
  await page.getByLabel('What is going on?').waitFor();
  assert(!(await page.getByText(/Ctrl \+ Enter/).isVisible()), 'no keyboard tip on phones');
};

const ROBUSTNESS = async (page) => {
  // Deep links without answers show helpful states instead of blank screens
  await page.goto(`${BASE}/find-help/lab/contacts`);
  await page.getByText('A few answers are still missing').waitFor();
  await page.goto(`${BASE}/find-help/lab/request`);
  await page.getByText('Your request is not ready yet').waitFor();
  await page.goto(`${BASE}/find-help/unknown`);
  await page.getByText('We could not find that help category').waitFor();
  await page.goto(`${BASE}/nope`);
  await page.getByText('This page does not exist').waitFor();
  // Network failure state
  await page.route('**/api/faqs', (r) => r.abort());
  await page.goto(`${BASE}/faq`);
  await page.getByText('We could not load the FAQ').waitFor();
  await page.unroute('**/api/faqs');
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByRole('button', { name: /Should I contact my instructor or my TA/ }).click();
  await page.getByText(/Start with the TA for clarification/).waitFor();
};

const KEYBOARD = async (page) => {
  await page.goto(BASE);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.keyboard.press('Tab');
  assert((await page.evaluate(() => document.activeElement?.textContent)) === 'Skip to main content', 'skip link first');
  await page.goto(`${BASE}/find-help`);
  await page.getByText('Coursework & Assignments').waitFor();
  await page.locator('input[name="category"]').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  const checked = await page.evaluate(() => document.querySelector('input[name="category"]:checked')?.value);
  assert(checked === 'lab', `arrow keys move the selection (got ${checked})`);
  await page.keyboard.press('Enter');
  await page.waitForURL('**/find-help/lab?step=1');
  // Larger text toggle
  await page.getByRole('button', { name: 'Larger text' }).click();
  assert((await page.evaluate(() => document.documentElement.dataset.textSize)) === 'large', 'text size toggles');
};

// ---------------------------------------------------------------- responsive checks

const PAGES = ['/', '/find-help', '/find-help/not-sure', '/find-help/coursework?step=1', '/directory', '/faq', '/about'];
const WIDTHS = [360, 768, 1024, 1440];

async function responsive(browser) {
  const problems = [];
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    for (const p of PAGES) {
      await page.goto(BASE + p);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) problems.push(`${p} @${width}px overflows by ${overflow}px`);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('button, a[href], input:not([type=hidden]):not(.sr-only), select')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && (r.height < 24 || r.width < 24) && !el.closest('p, li, dd');
          })
          .map((el) => `${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}`),
      );
      if (small.length) problems.push(`${p} @${width}px small targets: ${small.join(', ')}`);
      if ([360, 1440].includes(width)) {
        const name = (p.replace(/[/?=]+/g, '-').replace(/^-|-$/g, '') || 'home') + `-${width}`;
        await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
      }
    }
    await context.close();
  }
  return problems;
}

// ---------------------------------------------------------------- run

const browser = await chromium.launch();
await journey('J1 Not sure → guidance → recommendation', J1, browser);
await journey('J2 Coursework → instructor request, edit, copy', J2, browser);
await journey('J3 Lab issue → TA recommendation → request', J3, browser);
await journey('J4 Technical issue → IT support → mailto', J4, browser);
await journey('J5 Directory search, filters, empty state', J5, browser);
await journey('J6 Validation error → back → edit → progress kept', J6, browser);
await journey('J7 Prototype problems fixed', J7, browser);
await journey('J8 Website problems fixed', J8, browser);
await journey('Robustness: missing data, 404, network failure', ROBUSTNESS, browser, { allowNetworkErrors: true });
await journey('Keyboard: skip link, radio arrows, Enter, text size', KEYBOARD, browser);
const problems = await responsive(browser);
await browser.close();

for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? `  (${r.ms} ms)` : `\n      ${r.error}`}`);
console.log(problems.length ? `\nResponsive issues:\n  ${problems.join('\n  ')}` : `\nResponsive: no horizontal overflow or tiny targets on ${PAGES.length} pages × ${WIDTHS.length} widths`);
process.exit(failures || problems.length ? 1 : 0);
