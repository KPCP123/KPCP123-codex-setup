# My Codex setup

[![Current version](https://img.shields.io/badge/version-v1.1.1-blue)](package.json)

I use [AGENTS.md](AGENTS.md) to tell Codex how I work across projects. It asks Codex to pick the smallest set of relevant skills, keep changes focused, and show what it verified. This repository backs up those instructions and the five skills I use for planning, building, and shipping software.

## Install

With [Node.js 22 or newer](https://nodejs.org/) installed, run this in your terminal.

```sh
npx --yes "https://github.com/KPCP123/codex-setup/archive/HEAD.tar.gz?v=1.1.1"
```

**Existing files stay in place.** The [installer](install.mjs) prints its version and the paths it adds or skips. Append `--dry-run` for a preview or `--version` to check the installer version without changing your setup.

**Used an older command?** Copy the full URL above, including the version after `?v=`. This gives each release a separate `npx` cache entry. The URL downloads the default branch, so always copy the command from the latest README. If you already downloaded the repository, run `node install.mjs` from its root folder.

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

Running the command again adds only missing items. To update an existing file, compare it with the repository and merge your changes.

## Uninstall

Preview the paths first. If you see `Kept untracked`, follow the [older installation instructions](#older-installations).

```sh
npx --yes "https://github.com/KPCP123/codex-setup/archive/HEAD.tar.gz?v=1.1.1" --uninstall --dry-run
```

To remove the items marked `Would remove`, run the command without `--dry-run`.

```sh
npx --yes "https://github.com/KPCP123/codex-setup/archive/HEAD.tar.gz?v=1.1.1" --uninstall
```

`--delete` is an alias for `--uninstall`. From a downloaded copy, use `node install.mjs --uninstall`. Use the same account and `CODEX_HOME` as the install, then start a new Codex session.

The installer records the names and hashes of items it creates in `.codex-setup.json` inside your Codex home. Uninstall removes only recorded, unchanged items. It keeps edited instructions and skips the entire skill if a file is changed, missing, linked or added. Other skills and `config.toml` stay in place. The receipt disappears when no tracked items remain.

### Older installations

Version 1.0.0 created no receipt. If you used it, preview the extra files that qualify for removal.

```sh
npx --yes "https://github.com/KPCP123/codex-setup/archive/HEAD.tar.gz?v=1.1.1" --uninstall --legacy --dry-run
```

**Check every path marked `Would remove` before dropping `--dry-run`.** The `--legacy` option also selects untracked copies of `AGENTS.md` and the five skills that exactly match this package, including identical copies you installed yourself. It never targets skills under `~/.codex/skills/`.

## Optional tools

My instructions also mention tools I install separately. The five skills above work on their own.

- Ask Codex to use `$skill-installer` for [Playwright](https://github.com/openai/skills/tree/main/skills/.curated/playwright) and [Security Best Practices](https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices).
- For design work, see [Impeccable](https://github.com/pbakaus/impeccable#installation) and [Taste](https://github.com/Leonxlnx/taste-skill). The Windows section references my local `TasteLocal.exe` helper. It only applies if that file exists and is limited to trusted, self-contained local pages.
- I also use [Superpowers](https://github.com/obra/superpowers), Ponytail from the Codex plugin catalog, and [REA](https://github.com/morluto/rea). You can remove instructions for tools you don't use.

## Maintaining a backup

Copy only the updated `AGENTS.md` and personal skill files into the repository. Keep credentials, history and private settings out of the diff.

For every change to the installer or bundled files, run `npm version patch --no-git-tag-version` before committing. The version hook updates this badge and every download URL. If you edit `package.json` by hand, run `node scripts/sync-version.mjs` instead. Run `npm test`, review the changes and commit the version and README together. Use the local CLI until the commit reaches GitHub.
