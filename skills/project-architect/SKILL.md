---
name: project-architect
description: Design or review software architecture for a new app, game, or service, or a change spanning multiple modules. Use for project structure, technology choices, module boundaries, data ownership, interfaces, and migrations. Skip routine fixes, isolated UI edits, and work that simply follows an established design.
---

# Project Architect

Resolve the structural decisions needed to build the requested behavior. Start from the user's goals and any agreed design. Feed decisions into implementation planning without repeating discovery.

## Ground the design

- For existing software, inspect project instructions, manifests, entry points, and a representative path through the code and tests. Identify where behavior and state live today. Distinguish observed paths from proposals. If the implementation already supports the change, reuse it and explain where the change fits.
- For a new project, identify the first useful user action, deployment target, and constraints that affect the design. Treat stated technology choices as fixed unless the user asks to reconsider them. Ask only about unknowns that materially change the decision and cannot be resolved from context. Label reversible assumptions.
- For a review, start with concrete structural problems, their effects, and supporting evidence. Keep working parts in place.

## Choose boundaries by tracing behavior

1. Trace a representative action from input through validation, state changes, storage, and visible result. Name the component that owns each write and the rules it enforces. At a client/server boundary, distinguish client intent from authoritative state.
2. Check the most relevant failure case, such as a retried write, interrupted save, or stale result. Say who handles it and how to test the outcome. Use the trace to expose conflicting owners, circular dependencies, or hidden coupling.
3. Choose the simplest arrangement that satisfies those constraints. Prefer the project's existing conventions and deployment units. Justify a new layer, library, service, or data store by a concrete requirement. Where choices have meaningful costs, give a recommendation, the tradeoff, and what would change it.
4. For an existing system, identify the smallest compatible change. If contracts or stored data must change, describe how old and new versions coexist, how to verify the transition, and how to recover before removing old behavior.

## Hand off decisions

Give a compact design proportional to the task. Show the key decision and reason, the affected modules or proposed folders with their responsibilities, and the flow between them. Specify contracts, dependency direction, and conventions where they prevent ambiguity. Include a first end-to-end implementation step with an observable acceptance check.

Integrate this into the requested plan or implementation. For advice alone, stop at the design. Avoid creating scaffolding or separate architecture documents unless requested or required by the project. When implementation is in scope, carry the decisions forward without an extra approval round unless a consequential choice is unresolved.
