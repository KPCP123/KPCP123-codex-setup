---
name: release-checklist
description: Assess whether a software project, website, app, package, or game is ready to ship. Use for a pre-release review, production or publishing preparation, a launch decision, or a project-specific release checklist. Skip routine development, single-fix verification, and general code reviews without release intent.
---

# Release Checklist

Give the user a release decision tied to a specific candidate and target, with evidence and concrete next steps. If the user only wants a checklist or template, provide tailored unchecked items with acceptance criteria and stop without running checks or claiming readiness.

## Establish the scope

- Identify the candidate (commit plus local changes, build ID, package, or game version), release target, and critical user journeys. Distinguish staging from production. If a detail is missing, continue independent checks and explain any resulting limitation.
- Read applicable project instructions, release docs, build scripts, CI workflows, and changes since the last release where available. Use the project's required checks and the user's criteria first. Flag additional risks based on likely impact. Distinguish required checks from recommendations.
- A readiness request authorizes assessment only. Inspect scripts for side effects before running them. Prefer local, isolated or dry-run checks with test data. Do not publish, deploy, tag, change live data, run live migrations, make purchases, or send notifications as part of the checklist. Handle release actions only under separate explicit authorization. Redact secrets and personal data from evidence.

## Check what matters for this release

Tailor the checks to the product. Use the project's own commands and tools. Reuse results only when they cover this candidate, target and scope. Record the source, result, and limits of each check. Inspect actual outputs, including skipped tests.

- **Build and quality.** Verify version, dependencies, production build or package, tests, and required lint or type checks. Check the deliverable for missing assets, debug settings, and unintended files.
- **Core behavior.** Exercise the critical path and a relevant failure or recovery path on the candidate. For web or mobile, consider supported screen sizes, accessibility, load performance, and runtime errors. For multiplayer games, consider joining, reconnecting, multiple clients, and save integrity with isolated test data. For packages, try a clean install and a minimal consumer.
- **Production configuration.** Check required settings by name, permissions, release flags, and environment separation. Check for accidental inclusion of credentials without printing values. Scope findings to the evidence inspected.
- **Data and recovery.** For stateful changes, check compatibility, migration ordering, backup or restore evidence, and the recovery path if a rollout fails. Identify irreversible changes and any required recovery proof. A written recovery plan alone does not demonstrate a successful restore.
- **Operations and handoff.** Where applicable check release notes, setup instructions, monitoring, rollback triggers, and how to confirm the release is healthy afterward. Keep proposed post-release checks separate from completed checks.

If fixes are requested, make only authorized changes and rerun affected checks on the resulting candidate. Do not carry a pass forward after a relevant change.

## Report the decision

Lead with the candidate, target, and one verdict. Apply these rules in order.

1. **Not ready** if a required check failed or a confirmed blocker remains.
2. **Unverified** if there is no confirmed blocker but any required check lacks evidence, or the candidate or target is too uncertain to assess.
3. **Ready** only when all required checks passed for the stated scope and no blocker remains. Call out residual risks and optional checks separately.

Report each relevant check as **Passed**, **Failed**, **Skipped**, or **Unverified**. Use Skipped for optional or inapplicable checks with a reason. A required check that was skipped, unavailable, stale, or inconclusive is Unverified. Include concise evidence such as a command and outcome, test count, artifact ID, or observed behavior. Never infer a pass from a configured script, a previous build, or silence.

List blockers first, then missing evidence and nonblocking warnings. For each issue give the impact and the smallest corrective action or retest. A verdict never implies that deployment occurred.
