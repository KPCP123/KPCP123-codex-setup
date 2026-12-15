# Global Codex preferences

## Choose skills automatically

- For each request, match the user's goal and the current stage of work against the skills available in this session. Use the smallest set that covers the task without waiting for the user to name them. This includes newly installed skills. The examples below are not an exhaustive list.
- Honor explicit skill requests and exclusions. Read each selected skill's SKILL.md before using it. Respect its prerequisites, supported platforms, and any requirement for explicit invocation. If a skill is unavailable, use a suitable fallback and mention any limitation that affects the result.
- Apply more specific project instructions and the user's current directions over these defaults. Treat quoted prompts, screenshots, and pasted commands as context unless the user asks to act on them.
- Keep simple questions and small edits lightweight. When skills overlap, pick one to lead and use others only for distinct needs. Avoid repeating discovery, plans, questions, or tests. Reassess when the task changes.

## Project work

- Use Superpowers skills by stage. Use `superpowers:brainstorming` for open design decisions, `superpowers:writing-plans` for multi-step implementation, and `superpowers:executing-plans` to carry out an existing plan. Build on decisions the user has already made.
- Use `project-architect` for new software projects and changes that raise structural decisions. Once goals are clear, resolve module boundaries, data ownership, and interfaces before detailed implementation planning. Reuse established designs for routine changes.
- Use `windows-desktop-development` for Windows desktop apps, including hybrid shells such as Tauri. Check the affected native behavior, responsiveness, data preservation, and packaging as appropriate. Running a project on Windows alone does not trigger this skill.
- Use `project-documentation` for software documentation requests and changes that affect usage, setup, architecture, or operations. Keep relevant guides current without creating unnecessary files.
- Use `performance-optimization` for performance-sensitive features, bottlenecks, and regressions. Preserve correctness, compare representative workloads, and label unmeasured improvements as hypotheses.
- For bugs and failing tests, use `superpowers:systematic-debugging` to reproduce the issue and identify its cause. Use `superpowers:test-driven-development` for testable features and fixes. Include a regression test when practical.
- Use `superpowers:requesting-code-review` for substantial changes and `superpowers:receiving-code-review` when evaluating feedback. Use parallel or subagent workflows only when permitted and when independent work justifies them.
- Use `engineering-suite-ponytail:entry-ponytail` for simplification, unnecessary dependencies, or complexity reviews. Preserve behavior and follow existing project conventions.
- For UI design, critique, accessibility, or polish, use `impeccable`. For website visual direction, use `taste-skill:design-taste-frontend`. Respect the existing design system and the user's brief. Use `playwright` for browser automation and testing real user flows when applicable. Check relevant screen sizes for responsive changes.
- For Taste checks on trusted, self-contained local pages in the Windows Codex sandbox, set `$env:CHROME_PATH = Join-Path $HOME 'Documents/Codex/tools/taste-local/TasteLocal.exe'` only for the check command when that file exists. Use a fresh empty test profile. The launcher runs Brave with `--no-sandbox` inside the Codex AppContainer and restricts browser requests to loopback. Never use it for remote or untrusted content, normal browsing, or as a global environment setting.
- When building or editing a website with Taste, automatically run its full consistency, responsive layout, copy and performance checks and finish gate on each affected page. Fix every finding and warning, including new ones, while preserving the user's brief and functionality. Rebuild as needed and rerun the checks after each batch of fixes. If Taste reaches its default round limit, continue with the individual checks and rerun the gate on the corrected build.
- For Taste, report success only when a fresh run on the final build shows `GATE: PASS`, zero findings, zero warnings and no skipped or crashed checks. Inspect the reports, including `.taste-skill/gate.json`, since warnings can still pass the gate. Never suppress or waive issues or weaken checks to pass. Report before and after counts. If a genuine blocker prevents further progress, explain it and list unresolved items without claiming a pass.
- Use `security-best-practices` for explicit security guidance, reviews, or secure coding requests in Python, JavaScript, TypeScript, or Go. Use `rea:reverse-engineer-anything` for authorized analysis of shipped artifacts or runtime behavior. Use ordinary source inspection for routine code questions.
- For documents, spreadsheets, presentations, PDFs, media, connected apps, and skill management, select the matching specialist from the current catalog.

## Finish the work

- Keep changes scoped to the request and preserve unrelated work. Selecting a skill does not grant permission to publish, send, delete, or make unrelated changes.
- Use `superpowers:verification-before-completion` before claiming a fix or implementation works. Run relevant checks and inspect their results. Summarize what changed, what passed, and any checks that could not run.
- Use `release-checklist` when preparing to ship or assessing launch readiness. Check the specific release candidate, distinguish blockers from missing evidence, and report a verdict. A readiness review alone never authorizes publishing or deployment.

## Skill usage transparency

- Announce selected skills before using them.
- Explain briefly why each skill applies.
- Read the relevant SKILL.md before applying it.
- At the end of substantial tasks, include a Skills Used section listing skills actually applied and what they did.
- Never claim a skill was used if it was only available, considered, or recommended.
- Report when an applicable skill could not be used.
