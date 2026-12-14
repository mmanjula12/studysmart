# StudySmart

A study and time-management website for middle school students (ages 11–14), built for the
Ready, Set, Study pilot. It teaches the **HELP** method:

| | | Where in the app |
| --- | --- | --- |
| **H** | Have a list | **Today** tab |
| **E** | Estimate time | **Today** tab (suggested times) |
| **L** | Lay out the week | **Week** tab |
| **P** | Pace yourself | **Focus** and **Calm** tabs |

No accounts, no logins and no tracking. Everything a student types stays in the browser on their
own device.

- [Features](#features)
- [Run it on your computer](#run-it-on-your-computer)
- [Publish it and get a link to share](#publish-it-and-get-a-link-to-share)
- [Privacy: where data lives and how to delete it](#privacy-where-data-lives-and-how-to-delete-it)
- [Study helper chat (off by default)](#study-helper-chat-off-by-default)
- [Tests](#tests)
- [Changing the words](#changing-the-words)
- [How the code is organized](#how-the-code-is-organized)
- One-page checklist for the school district: [docs/DISTRICT-CHECKLIST.md](docs/DISTRICT-CHECKLIST.md)

## Features

**Today**
- A greeting, today's tasks, a progress bar, and the estimated time left.
- A "Checked Canvas today?" box that resets every day.
- Add a task with subject, what exactly, day (today plus the next 6 days) and minutes.
- **Suggested times.** As a student types, the minutes fill in with a reason, using these rules in order:
  1. the average of their own real focus time on up to 5 similar past tasks (same subject, and a
     shared keyword or the same kind of task);
  2. counting: about 2 min per page or 1.5 min per problem for ranges like "pages 20–35";
  3. a typical time: flashcards 15, practice problems 30, reading 25, notes 25, test prep 40,
     lab 40, writing 45, project 45;
  4. 20 minutes.

  Times are rounded to 5 minutes. If the student types their own number it's kept, and the app
  shows "We suggested X."
- A nudge when a task is too vague ("study", "homework", "math"…).
- A ▶ button on each task to focus on it, and delete with **Undo**.
- **Still to do from earlier:** unfinished tasks from past days, with "Move to today".

**Week**
- Monday to Sunday: weekly activities (↻) plus that week's tasks, with a total for each day.
- A **heavy-day** warning above 3.5 hours or above 5 things, for today onward, and a "Move…"
  menu to shift a task to a lighter day.
- Previous and next week arrows.
- Weekly activities (soccer, piano…) with the days they happen.

**Focus**
- Pomodoro (25 + 5), Sprint (15 + 3) or Custom, with the times shown before starting.
- A full-screen, distraction-free timer with a ring, the task, Pause, "Done with task" and Exit.
  Work and break alternate by themselves, and breaks offer "Give me a break idea".
- **Demo speed** for presentations: 1 minute passes in 1 second.
- The timer stays accurate in a background tab, because it works from timestamps. Real focus time
  is saved to the task every 15 seconds and when the page is hidden, and is added to the
  student's history when the task is done (if at least 1 minute was tracked).

**Calm**
- Box breathing with a growing and shrinking circle (1 or 3 minutes).
- Guided steps with countdowns: 5-4-3-2-1 grounding, finger breathing, stretch break, squeeze
  and release.
- Pep talks, 2-minute reset ideas, and a reminder to talk to a parent, teacher or school counselor.

**Learn**
- The HELP method, study tips (Pomodoro, practice testing, chunking projects, SUCCESS time,
  being specific).
- **Try it: plan a real week:** a 4-step walkthrough that adds an example week (dated from
  today) and visits each HELP step.
- **Your data:** "Clear all my data" (with a confirmation step) and "Show the example week".

**For everyone**
- Works in Chrome on school Chromebooks and in Safari and Chrome on phones. It's a plain website:
  no app store, no install prompt and no service worker.
- Light and dark mode follow the device setting.
- Accessible: works with the keyboard, has a visible focus outline, 44px tap targets, contrast
  checked in both themes, labels for screen readers, and respects "reduce motion". Every screen is
  checked automatically with axe.
- Sample data on first open, clearly labelled "This is an example week", with a **Start fresh**
  button.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (version 20 or newer; the "LTS" download is fine).
2. Open a terminal in this folder and run:

   ```bash
   npm install
   npm run dev
   ```

3. Open the address it prints, usually **http://localhost:5173**.

To check the finished, published version locally instead:

```bash
npm run build      # creates the website in the dist/ folder
npm run preview    # serves dist/ at http://localhost:4173
```

## Publish it and get a link to share

The built site is plain HTML, CSS and JavaScript files in `dist/`. There's no server or
database. Pick **one** of the options below.

### Option A: Vercel (how the pilot site is published)

The code is on GitHub, and Vercel builds and publishes it from there. The settings are in
[`vercel.json`](vercel.json), so there's nothing to type into Vercel's build settings.

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Choose **Add New… → Project**, find the `studysmart` repository and click **Import**.
   (If it isn't listed, click **Adjust GitHub App Permissions** and give Vercel access to it.)
3. Leave the settings as they are (Framework: Vite, build `npm run build`, output `dist`) and
   click **Deploy**.
4. After about a minute you get a link like `https://studysmart-xxxx.vercel.app`. Under
   **Settings → Domains** you can change it to something easier, like `studysmart-pilot.vercel.app`.

After that, every `git push` to `main` publishes a new version automatically. Other branches and
pull requests get their own preview links. Separately, GitHub Actions runs all the tests on every
push (the **Actions** tab on GitHub). Check it's green before sharing a new version.

The study helper stays off. To turn it on later (only with a district-approved backend), add
`VITE_STUDY_HELPER` and `VITE_STUDY_HELPER_URL` under Vercel → **Settings → Environment
Variables**, then redeploy.

### Option B: Netlify (free, link like `https://studysmart-pilot.netlify.app`)

**Quickest (no GitHub needed):**

1. Run `npm run build`.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop), sign up, and drag the **`dist`
   folder** onto the page.
3. Netlify gives you a link straight away. Under **Site configuration → Change site name**
   you can make it something like `studysmart-pilot`.

To update the site, build again and drag the new `dist` folder onto the site's **Deploys** page.

**Automatic (from GitHub):** with the code on GitHub, in Netlify
choose **Add new site → Import an existing project → GitHub** and pick the repository. The
settings in [`netlify.toml`](netlify.toml) are used automatically, and they also add extra
security headers.

### Option C: the school's own web server

Run `npm run build` and copy everything inside `dist/` to any folder on the server. The site
uses relative paths, so it works at any address (e.g. `https://school.example.org/studysmart/`).
There's nothing to install on the server.

> **Tip:** Students on the same Chromebook share the browser's data unless they sign in to
> Chrome separately. School Chromebooks normally give each student their own Chrome profile, so
> each student has their own list.

## Privacy: where data lives and how to delete it

- **No accounts, no names, no analytics, no tracking, no ads, and no third-party scripts, fonts or
  images.** Fonts are part of the site itself.
- Everything a student enters (tasks, weekly activities, past focus times, and the date they last
  ticked "Checked Canvas") is saved **only in that browser's local storage on that device**, under
  the key `studysmart:data`. **Nothing is sent to any server.**
- Because of that, data **doesn't move between devices**: a list made on a Chromebook won't appear
  on a phone. Clearing the browser's site data also deletes it.
- Finished tasks older than 4 weeks are tidied away automatically (their focus times stay in
  history, capped at the last 100).
- The published site includes a Content-Security-Policy that only lets the page load files from
  its own address and connect only to itself. A browser test watches every network request
  while using the whole app and fails if anything goes elsewhere.
- The study helper chat is off and not included in the site (see below).

**How a student resets their data:**
- **Learn tab → Your data → Clear all my data → Yes, delete everything.** This removes everything
  on that device and can't be undone.
- Or **Start fresh** on the example-data banner, the first time the app opens.
- Or clear the browser's data for the site (Chrome: the lock icon next to the address → Site
  settings → Delete data).

The one-page version for the district is [docs/DISTRICT-CHECKLIST.md](docs/DISTRICT-CHECKLIST.md).

## Study helper chat (off by default)

StudySmart includes a study helper chat: an **Ask** button, a task picker, suggestion chips that
fit the task, and chat bubbles. It is **turned off by default**. With the flag off, the chat code
is left out of the built website entirely, so there is no Ask button and nothing to switch on in
the browser.

The website never calls an AI service itself and never contains an API key. When the helper is
turned on, the website talks only to **one backend address that the school district runs and
approves**. The site's Content-Security-Policy is built to allow that one address and nothing else.

### The feature flag

Set these when **building** the site (in a `.env.local` file, or in your hosting provider's
build settings):

| `VITE_STUDY_HELPER` | What happens |
| --- | --- |
| not set, or `off` | No chat at all (the default). |
| `mock` | Demo mode: canned example replies, clearly labelled "Demo", and nothing leaves the browser. Good for presentations. |
| `on` | Real mode. Also set `VITE_STUDY_HELPER_URL=https://…` to the district backend. The build refuses a non-https address. |

```bash
VITE_STUDY_HELPER=mock npm run dev     # try the demo chat locally
```

### What the website already does

- Sends only the recent conversation (last 12 messages) and the picked task's subject, text and
  minutes. It sends no names, no device ID and no cookies (`credentials: 'omit'`, no referrer).
- Blocks messages that look like they contain an email address, phone number, street address or
  "my name is…", and asks the student to take the details out first.
- If a message suggests the student may be in danger, it immediately shows a message pointing to
  a trusted adult, **988** (call or text) and **911**. That message comes from the app itself and is
  not sent to the backend.
- Keeps chats in memory only. They are never saved, and they're gone when the page closes.

### What a district-approved backend must do

The interface is in [`src/helper/backend.ts`](src/helper/backend.ts). The backend receives
`POST {messages, task}` as JSON and returns `{"reply": "..."}` or a streamed `text/plain` body.

1. **Keep the AI provider's API key on the server.** It must never be sent to the browser.
2. **Add the system prompt on the server.** Use [`src/helper/systemPrompt.ts`](src/helper/systemPrompt.ts):
   hints and practice rather than homework answers, short kid-friendly replies, never asking for
   personal information, and pointing to a trusted adult, 988 or 911 if a student is in distress.
   Don't trust a prompt sent from the browser.
3. **Filter content in both directions.** Moderate what students send and what the model replies
   before it reaches a student, and refuse anything off-topic or unsafe.
4. **Store nothing.** Don't log or keep message text, and turn off any provider-side data
   retention or training on the data. Keep only counts that can't identify anyone, if any.
5. **Limit use.** Add rate limits per school network and size limits per message, and answer
   `429` when busy (the app shows a friendly "try again in a minute").
6. **Allow only the StudySmart website** to call it (CORS restricted to the site's address), over
   HTTPS only.
7. **Get approval before turning it on for students**, including what's needed for users under 13:
   COPPA, FERPA, the district's data-privacy agreement with the AI provider, and parent
   notification or consent as required.

## Tests

```bash
npm test             # unit tests: time estimates, heavy-day rules, timer, dates, saving, safety checks
npm run test:e2e     # browser tests in Chromebook-size Chrome and iPhone Safari (builds the site first)
```

Before the first browser test run: `npx playwright install chromium webkit`.

The browser tests run against the **built** site (with its security policy). They cover every
screen, include accessibility scans in light and dark mode, and use a fake clock so a 25-minute
timer can be tested in a moment. A second build with the study helper in demo mode is tested too.

## Changing the words

Most of the text students see lives in plain lists you can edit without touching the logic:

| File | What's in it |
| --- | --- |
| [`src/content/focus.ts`](src/content/focus.ts) | Timer messages and break ideas |
| [`src/content/calm.ts`](src/content/calm.ts) | Guided activities, pep talks, reset ideas |
| [`src/content/learn.ts`](src/content/learn.ts) | Study tips and the HELP descriptions |
| [`src/state/sampleData.ts`](src/state/sampleData.ts) | The example week shown on first open |
| [`src/logic/estimate.ts`](src/logic/estimate.ts) | Typical times per kind of task |
| [`src/logic/overload.ts`](src/logic/overload.ts) | The heavy-day limits (210 minutes, 5 items) |

## How the code is organized

React + TypeScript, built with Vite into static files. Plain CSS (design tokens in
`src/styles/tokens.css`, CSS modules per screen).

```
src/
  logic/        pure, unit-tested rules: estimate, overload, timer, breathing, dates, week, today
  state/        data types, saving to the browser, sample data, app state (one reducer)
  features/     one folder per screen: today, week, focus, calm, learn, helper
  helper/       study helper: feature flag, backend interface, system prompt, safety checks
  content/      words students see (editable lists)
  components/   app shell pieces shared by screens
tests/e2e/      Playwright browser tests
docs/           district checklist
reference/      the original prototype and project brief
```

Data model (saved as one JSON value in local storage):

```ts
Task      { id, subject, text, minutes, date: 'YYYY-MM-DD', done, focusedSec, logged }
Baseline  { id, text, minutes, weekdays: number[] }   // 0 = Monday
History   { subject, text, minutes }                  // real focus time of finished tasks
AppData   { version: 1, tasks, baseline, history, canvasCheckedOn, isSample }
```
