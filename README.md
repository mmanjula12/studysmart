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
