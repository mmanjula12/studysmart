I want you to build "StudySmart," a study and time-management website for middle school students (ages 11–14). It's part of a student-led community project on academic pressure that we're piloting at one middle school. I've attached index.html, a working single-file prototype. Use it as the reference for screens, behavior, wording and look, but build a proper, maintainable website.

Before writing code, read the prototype, then give me a short plan (stack, folder structure, data model, milestones) and wait for my OK.

## Who it's for and the core idea
- Users: middle schoolers, mostly on school Chromebooks and some phones.
- The app teaches the HELP method:
  H = Have a list, E = Estimate time, L = Lay out the week, P = Pace yourself.
- A survey of 61 students showed they most want study methods (71%) and time management (56%), so the website should feel practical and encouraging, not like another chore.

## Hard requirements (privacy, access and safety)
- It's a website students open in a browser (e.g., studysmart.example.org). No app store, no "install" prompt, no PWA or service worker. Do not build it as an installable app.
- It must work in Chrome on school Chromebooks, plus Safari and Chrome on phones.
- No accounts, no logins, no names, no analytics, no tracking, no third-party scripts.
- All data stays in the student's own browser (localStorage, or IndexedDB if needed). Nothing is sent to a server.
- Include "Clear all my data" with a confirmation step.
- Accessible: keyboard navigation, visible focus, 44px tap targets, good color contrast, screen-reader labels, and respect for prefers-reduced-motion.
- Light and dark mode.

## Tech stack (suggested; push back if you have a better reason)
- React + TypeScript + Vite, built as a static website (plain HTML/CSS/JS files), so it can be hosted for free on GitHub Pages, Netlify or the school's web server. No backend for v1.
- No PWA plugin, no service worker, no install prompt.
- Plain CSS or CSS modules.
- Unit tests for the logic (time estimates, overload rules, timer) with Vitest, plus a few end-to-end tests with Playwright.

## Features (match the prototype)
1. Today (H + E)
   - Greeting, today's tasks, a progress bar, and the total estimated time left.
   - A daily "Checked Canvas today?" checkbox that resets each day.
   - Add a task: subject, what exactly, day, minutes.
   - Vague-task nudge: if the task is just "study", "homework", "math" or similar words, suggest being specific.
   - Each task has a ▶ button that starts focus mode on it, and a delete button.
2. Smart time estimate
   - When a task is typed, auto-fill a suggested time and show why.
   - Order of rules:
     a) Average of the student's actual focus time on similar past tasks (same subject and a shared keyword or the same category; up to the last 5).
     b) Count-based: about 2 min per page for page ranges, about 1.5 min per problem for problem ranges.
     c) Typical time by category: flashcards 15, practice problems 30, reading 25, notes 25, test prep 40, lab 40, writing 45, project 45.
     d) Default 20.
   - Round to 5 minutes.
   - If the student edits the minutes, keep their value and show "We suggested X."
   - Record actual focused time per task; log it to history when the task is completed (only if at least 1 minute was tracked).
3. Week (L)
   - A baseline week of recurring activities (e.g., soccer Tue/Thu) plus this week's tasks, with a total per day.
   - Warn when a day has more than 3.5 hours or more than 5 items.
4. Focus (P)
   - Modes: Pomodoro 25+5, Sprint 15+3, Custom.
   - The selected mode's times show on screen before starting.
   - A full-screen distraction-free timer with a ring, the task name, Pause, "Done with task" and Exit.
   - Work and break cycles alternate automatically; break screens show messages and a "Give me a break idea" button.
   - A "demo speed" toggle (1 minute = 1 second) for presentations.
   - The timer must stay accurate when the tab is in the background (use timestamps, not tick counting).
5. Calm (P)
   - Box breathing with an animated circle (1 or 3 minutes).
   - Guided step-by-step activities with countdowns: 5-4-3-2-1 grounding, finger breathing, stretch break, squeeze and release.
   - Pep talk cards and a list of 2-minute reset ideas.
   - A gentle line encouraging students to talk to a parent, teacher or school counselor.
6. Learn
   - Short tips: Pomodoro, practice testing/Quizlet, chunking big projects, using SUCCESS period, being specific.
   - A 4-step "Try it: plan a real week" walkthrough that adds an example week and guides the student through each HELP step.
7. Study helper chat (build it, but OFF by default)
   - Put it behind a feature flag. Do NOT call any AI API from the browser or put API keys in the website.
   - Design the UI (top-right "Ask" button, task picker, suggestion chips by task type, chat bubbles), plus a pluggable interface for a future backend.
   - Include the system prompt from the prototype: hints and practice, not homework answers; short, kid-friendly replies; never ask for personal information; point to a trusted adult, 988 or 911 if a student says they're in distress.
   - Write a short README section on what a district-approved backend would need (server-side key, content filtering, no storage of student messages, approval for under-13 users).

## Look and feel
- Colors: navy #1F2A44, cream #FBF8F1, orange #F2A33A (actions), teal #1F7A6F (calm and progress), mint #EAF3F0.
- Fonts: Fredoka for headings, Nunito Sans for text.
- Friendly, calm and uncluttered, with a bottom tab bar on phones and a comfortable centered layout on Chromebooks.
- Sample data on first open (clearly an example) so a demo isn't empty, with an option to start fresh.

## Deliverables
- The working website, with clear step-by-step instructions to run it locally and to publish it on GitHub Pages or Netlify, so I end up with a link I can share with the school.
- Tests passing.
- README covering features, privacy approach (data stays in the browser on that device and doesn't move between devices), how to reset data, and the chat feature flag.
- A short checklist I can show the school district: what data is stored, where, and how to delete it.

Work in small milestones and show me each one running before moving to the next.
