# Build log

This is the story of the build, based on the commits and the notes kept during the assignment. Dates use IST. I did not track every hour, so the gaps are left visible. Commit dates show when work was saved, and some work carried over to the next day.

## Day 1 · 21 December 2026

**Time** — Not recorded.

I started by reading the brief and splitting the work into a checklist. The first commit set up the app and the project files. I added the day-by-day plan and wrote down the design direction. The idea was a small tool where someone could see their current LLM bill and try a different scenario.

The setup took longer than expected when dependency installation hit an environment approval limit. I kept the plan and repo setup moving. The dependency and repo hygiene work was saved in fb93433. Next up was the pricing catalogue and the cost engine.

**Commits** — 8138a03, 03a4a12, 3910da2, 282b6b4, fb93433

## Day 2 · 22 December 2026

**Time** — No work session recorded.

No changes were committed this day. The pricing research and engine work planned here moved into the next sessions. I cannot reliably add hours for this date.

## Day 3 · 23 December 2026

**Time** — 0.2 hours recorded for the initial session. Follow-up time was not tracked.

I built the first typed cost engine and intake validation. The engine takes request volume and token counts, then works through the cost changes in order. The first version needed a clear way to explain where each saving came from.

The important lesson was that discounts can overlap. Adding two advertised percentages together can give a very wrong answer. I kept the calculation separate from the AI draft so the same inputs always produce the same estimate.

**Commits** — b23e7b7, 3bcfc37

## Day 4 · 24 December 2026

**Time** — Not recorded.

I saved the model catalogue and its source notes, then finished the multi-workload editor and AI intake. The editor lets people change the model, volume, token counts and scenario assumptions. The AI draft is reviewed before it enters the workspace. Manual entry stays available if intake fails.

I also worked on the results view. A suggested model is only a starting point, so the interface needs to show the current model and the actual selected scenario clearly.

**Commits** — 836a08b, 294f2c3, a5e008b

## Day 5 · 25 December 2026

**Time** — Not recorded.

I added the detailed results and public report flow. A saved report gets a random link. Workload names are replaced with numbered labels in the public snapshot. Contact details belong in a separate record.

The report also got social preview metadata. The useful part was making the report readable on its own, with costs and assumptions included. Live storage and email still needed service credentials.

**Commit** — 959f0d9

## Day 6 · 26 December 2026

**Time** — Not recorded.

I finished the dark themes, motion and reduced-motion styles. I also added the report email flow, private lead storage and the fallback link when delivery fails. The release materials included the README, architecture notes, screenshots and a captioned walkthrough.

I ran lint, type checking, tests and the production build. The automated checks cover the engine and important failure paths with mocks. They do not prove that a real email or provider request works.

The last documentation commits recorded the Git dates and CI evidence. The interview notes and actual hours still needed real input.

**Commits** — a52e872, c79464e, 29a344f

## Day 7 · 27 December 2026

**Time** — Not recorded.

The latest UI fixes were saved in 3b58ba0. The workspace now has a cost comparison and a fuller recommendation view. Workloads can be browsed with the carousel, and the recommendation section includes search and CSV export.

I deployed the main branch to a new Vercel project, meterline-lens. The production build reached Ready and the site loaded in a browser. I set the canonical app URL and redeployed. The second deployment also reached Ready.

**Live app** — [Meterline Lens](https://meterline-lens.vercel.app)

**Still open** — Production AI intake, saved reports and email need their service credentials. A live end-to-end check is still needed after those are set. Three real customer interviews, untracked hours, a deployed accessibility audit and the submission confirmation remain to be completed.

## What I would check next

- Configure the optional services and test each flow with a safe sample workload.
- Check the public report and email fallback on the deployed site.
- Run the mobile audit and record the actual scores.
- Add real interview notes with permission, then submit the form and save the receipt.
