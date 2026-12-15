---
name: performance-optimization
description: Diagnose slow software, benchmark changes, or design performance-sensitive features across desktop, web, games, and services. Use for measured regressions, explicit speed or resource goals, or changes on high-volume paths such as large lists and repeated background work. Skip unrelated edits and speculative tuning.
---

# Performance Optimization

Start with the user-visible outcome and preserve correctness. For design-only work, identify the likely limiting operation, the expected workload, and a test that can confirm it. Label estimates and avoid claiming measured improvements.

## Establish a comparable baseline

- Pick the relevant metric and define its boundaries. Examples include launch to first usable interaction, input to painted result, idle CPU over a fixed interval, memory retained after repeated open/close cycles, frame time, or requests per action. Include a guardrail such as peak memory, accuracy, or event loss.
- Use a representative, reproducible workload and a realistic stress case. Prefer existing benchmarks, local fixtures, and isolated test data. Record revision, build mode, environment, dataset, and cache state. Separate startup from steady state and cold runs from warm runs. Avoid load testing production or third-party services without authorization.
- Measure before changing code when possible. Repeat noisy runs, record sample counts and spread, and use a summary appropriate to the sample size. Do not infer a high percentile from a handful of samples. If the original build cannot run, report the missing baseline. Never discard local changes to recreate one.

## Find the bottleneck

Follow one action across components. Measure elapsed time, work counts, or allocations at boundaries before choosing a fix. Separate time spent waiting, computing, transferring data, and rendering. Use the project's existing profiler, tracing, or test harness when possible. Keep instrumentation bounded and redact sensitive values.

- **UI and startup.** Count rendered rows, redundant updates, cross-process messages, layout passes, and work before first interaction. Confirm that deferring work does not simply move a stall to the first click.
- **CPU and memory.** Compare idle versus active work, repeated operations, allocations, timers, and resource lifetimes. Separate peak memory from sustained retention after cleanup.
- **Network, disk, and storage.** Measure calls per action, bytes, duplicate fetches, query count, round trips, and unnecessary writes. Distinguish local work from external latency.
- **Concurrency.** Inspect queue depth, overlapping jobs, lock waits, retries, cancellation, and backpressure. Increasing concurrency can reduce latency while exhausting memory or overloading a dependency.

## Change and verify

Target the dominant measured cost. Prefer reducing redundant work before adding caches, dependencies, or background workers. For any cache define invalidation and bounds. For batched or asynchronous work preserve order, error handling, and cancellation where required.

Rerun the same workload under comparable conditions and the relevant correctness tests. Check the guardrail and important cases such as empty data or repeated use. If a benchmark is impractical, provide a reproducible measurement procedure and distinguish static findings from observed results.

Report the metric, units, sample count, baseline, result, and tradeoffs when measured. If conditions differ, results overlap substantially, or tests are unavailable, explain the uncertainty. Avoid claiming an overall speedup from a proxy metric or a single run.
