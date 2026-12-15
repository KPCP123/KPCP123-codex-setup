---
name: project-documentation
description: Write, review, or update software project documentation, including README, setup, architecture decisions, changelog, and troubleshooting. Use during implementation when changes affect how someone uses, builds, extends, migrates, or operates the project. Skip routine edits with no documentation impact.
---

# Project Documentation

Help the next reader complete a real task or understand a consequential decision. For a documentation request, stay within the requested audience and scope. For implementation work, update affected guidance alongside the change, unless the user limits edits. Do not turn a review or explanation into a file change.

## Establish what changed

1. Check local instructions and existing docs, then compare the relevant diff, entry points, manifests, tests, CI, and release conventions. Identify the authoritative source for each claim. Distinguish shipped behavior, unreleased work, and proposals.
2. Ask what a user, contributor, or operator would now do differently. If an existing instruction would fail or mislead, correct it where readers already look. If there is no durable change in usage, setup, architecture, or operations, avoid documentation churn.
3. Reuse the existing structure and language. Edit the source of generated documentation and use its normal build process. Create a new document only when a distinct audience or a substantial subject warrants one. Link it from the nearest relevant index.

## Pick the smallest useful update

- **README and feature guidance.** Show the supported platform, prerequisite, shortest working path, visible result, and any changed defaults. Link to deeper material instead of duplicating it.
- **Development and build.** Give the working directory, required tools, exact commands, configuration keys with safe example values, and expected outputs. Distinguish a development preview from a packaged release. Include Windows shell syntax where appropriate.
- **Architecture and decisions.** Map real modules to responsibilities and dependencies. Trace one important request or state change. Record a durable decision with its constraint, rationale, consequence, and when to revisit it. Preserve historical decisions and mark superseded guidance clearly.
- **Changelog and migration.** Follow project conventions. Describe observable effects, compatibility, and any user action required. Keep unreleased work separate. Never invent release dates, versions, or support commitments.
- **Troubleshooting.** Connect a reproducible symptom to a diagnostic check, safe remedy, and confirmation. Label unconfirmed causes. Avoid real credentials, account data, private paths, and sensitive logs.

## Verify as a reader

Check changed links, anchors, filenames, command flags, and referenced configuration against the project. Run relevant documentation builds, examples, or safe commands in an isolated environment when practical. Never run deployment, deletion, or migration commands solely to verify documentation. Report what was checked, what could only be inspected, and any conflict that remains. Keep project knowledge in the maintained docs, without copying chat history or rewriting agent instructions unless requested.
