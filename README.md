# My Codex setup

I use [AGENTS.md](AGENTS.md) to tell Codex how I work across projects. It asks Codex to pick the smallest set of relevant skills, keep changes focused, and show what it verified. This repository backs up those instructions and the five skills I use for planning, building, and shipping software.

## Install

With [Node.js 22 or newer](https://nodejs.org/) and [Git](https://git-scm.com/) installed, run this in your terminal.

```sh
npx --yes github:KPCP123/codex-setup
```

**Existing files stay in place.** The [installer](install.mjs) prints each path it adds or skips. Append `--dry-run` to preview the changes. If you already downloaded the repository, run `node install.mjs` from its root folder. No `npm install` step is needed.

Start a new Codex session and try this prompt.

> Use $project-architect to sketch the structure of a personal expense tracker. Keep the first version small and explain where the data lives.

## What's included

| Skill | When I use it |
| --- | --- |
| [Project Architect](skills/project-architect/SKILL.md) | Decide which modules own the data and how they communicate. |
| [Windows Desktop Development](skills/windows-desktop-development/SKILL.md) | Check native behavior, responsiveness, packaging, and upgrades. |
| [Performance Optimization](skills/performance-optimization/SKILL.md) | Find a bottleneck and measure the change against a baseline. |
| [Project Documentation](skills/project-documentation/SKILL.md) | Keep setup instructions and usage examples accurate. |
| [Release Checklist](skills/release-checklist/SKILL.md) | Check a release candidate and flag blockers or missing evidence. |

## Where the files go

- [Global instructions](https://developers.openai.com/codex/guides/agents-md/) go in `~/.codex/AGENTS.md`, or in `CODEX_HOME` if set. If you already have that file, copy over the sections you like manually. A nonempty `AGENTS.override.md` takes precedence.
- [Personal skills](https://developers.openai.com/codex/skills/) go in `~/.agents/skills/`. The installer skips a skill if its folder already exists there or under your Codex home's `skills/` directory.

Running the command again adds only missing items. To update an existing file, compare it with the repository and merge your changes. To undo an install, remove only the paths marked `Installed` after saving any edits. Restart Codex afterward.

## Optional tools

My instructions also mention tools I install separately. The five skills above work on their own.

- Ask Codex to use `$skill-installer` for [Playwright](https://github.com/openai/skills/tree/main/skills/.curated/playwright) and [Security Best Practices](https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices).
- For design work, see [Impeccable](https://github.com/pbakaus/impeccable#installation) and [Taste](https://github.com/Leonxlnx/taste-skill). The Windows section references my local `TasteLocal.exe` helper. It only applies if that file exists and is limited to trusted, self-contained local pages.
- I also use [Superpowers](https://github.com/obra/superpowers), Ponytail from the Codex plugin catalog, and [REA](https://github.com/morluto/rea). You can remove instructions for tools you don't use.

## Maintaining a backup

This is a snapshot. To refresh it, copy your updated `AGENTS.md` and the relevant skill files into this repository, review the diff for private details, then run `node --test` before committing. Keep credentials, session history, and personal configuration outside the repository.
