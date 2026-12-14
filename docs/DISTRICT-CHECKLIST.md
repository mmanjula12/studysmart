# StudySmart: data and privacy checklist

**What it is:** a study-planning website for middle school students (homework list, time
estimates, weekly plan, focus timer, calming activities). It's a plain website opened in a
browser, with no app to install. It was built for the student-led Ready, Set, Study pilot.

## At a glance

| Question | Answer |
| --- | --- |
| Accounts or logins? | **None.** No sign-up, no passwords, no student names or IDs. |
| Is any student data sent to a server? | **No.** The website is static files only and has no database or backend. |
| Analytics, tracking, ads or cookies? | **None.** No analytics, no tracking pixels, no ads, no cookies. |
| Third-party scripts, fonts or images? | **None.** Everything, including fonts, is served from the site's own address. |
| AI or chatbot? | **Not included.** A study helper chat exists in the code but is turned off, and with it off it is left out of the published site entirely (see the last section). |
| Works on | Chrome on school Chromebooks; Safari and Chrome on phones. |

## What is stored, and where

All data stays **in the student's own browser on that device** (browser "local storage", key
`studysmart:data`). It is never uploaded and does not sync between devices.

| Data | Example | Kept for |
| --- | --- | --- |
| Homework tasks: subject, short description, day, estimated minutes, done or not | "Math: Worksheet 5.2, 30 min, Tue" | Until deleted. Finished tasks are removed automatically after 4 weeks. |
| Focus time recorded on a task | "focused 25 min" | With the task |
| Past focus times (subject, task description, minutes), used to suggest times | "Science: Ch. 3 flashcards, 15 min" | The latest 100 only |
| Weekly activities | "Soccer practice, Tue/Thu, 90 min" | Until deleted |
| Date the student last ticked "Checked Canvas today?" | "2026-12-14" | Replaced daily |

**Not stored:** names, emails, student IDs, location, device identifiers, usage logs or chat
messages.

## How to delete it

- **In the app:** Learn tab → *Your data* → **Clear all my data** → **Yes, delete everything**.
  This removes everything on that device straight away.
- **In the browser:** clearing the site's data or browsing history for the StudySmart address also
  deletes it.
- **Managed Chromebooks:** data is part of the student's Chrome profile, so it is removed along
  with the profile or by any policy that clears site data.

There is nothing to delete on any server, because nothing is stored on one.

## Safeguards built in

- A strict **Content-Security-Policy** that only allows the page to load files from, and connect
  to, its own address.
- An automated browser test that uses the whole app and **fails if any request goes to another
  website**, plus tests confirming "Clear all my data" empties storage.
- Accessibility checked automatically (axe, WCAG 2.2 AA rules) on every screen in light and dark
  mode, with keyboard support, 44px tap targets and reduced-motion support.
- The Calm tab encourages students to talk to a parent, teacher or school counselor when stressed.

## The study helper chat (off; needs district approval to turn on)

The chat is **off by default and not included in the published site**. It can only be turned on
by rebuilding the site with a setting that points to a **district-run backend**. The website never
holds an AI API key and never contacts an AI company directly. Before it is turned on, that
backend must:

- [ ] keep the AI provider's key on the server and add the approved instructions there (hints and
      practice, not homework answers, and never asking for personal information);
- [ ] filter content in both directions and store **no** student messages (with provider-side
      retention and training turned off);
- [ ] rate-limit use and accept requests only from the StudySmart site, over HTTPS;
- [ ] be approved under district policy, COPPA (users under 13), FERPA and the district's
      data-privacy agreement with the provider, with parent notice or consent as required.

The website already blocks messages that look like they contain an email, phone number, address
or name, and immediately points a student in distress to a trusted adult, **988** and **911**.

**Measuring the pilot:** feedback is collected by the team's separate follow-up survey, not by
the website.
