# StudySmart

A study and time-management website for middle school students, built around the **HELP** method:
**H**ave a list · **E**stimate time · **L**ay out the week · **P**ace yourself.

> Work in progress. Milestones 1–5 of 7 are done: every screen works. Still to come: the study helper chat (off by default) and the publishing guide.
> The full README (features, privacy, publishing, district checklist) comes in milestone 7.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install        # once
npm run dev        # then open the address it prints (usually http://localhost:5173)
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests (Chromebook-size Chrome and iPhone Safari). First time: `npx playwright install chromium webkit` |
| `npm run build` | Builds the finished website into `dist/` |
| `npm run preview` | Serves the built `dist/` folder so you can check it |

## Privacy in one paragraph

No accounts, no names, no analytics, no tracking and no third-party scripts or fonts. Everything a
student types is saved only in their own browser (`localStorage`, key `studysmart:data`) on that
device, and never moves between devices. The built site has a Content-Security-Policy that only
allows files from the site itself.

## Folders

```
src/logic/      pure, tested logic: time estimates, overload rules, timer, dates
src/state/      data types, saving to the browser, sample data, app state
src/components/ app shell pieces (screen layout, banners, tabs)
src/features/   one folder per screen: today, week, focus, calm, learn
reference/      the original prototype and project brief
```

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
