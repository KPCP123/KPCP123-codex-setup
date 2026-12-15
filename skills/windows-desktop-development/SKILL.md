---
name: windows-desktop-development
description: Build, troubleshoot, or review Windows desktop apps, including native and WebView shells such as Tauri or pywebview. Use for desktop UI, lifecycle, local data, Windows integration, installers, and updates. Running a web app, script, or game on Windows alone does not qualify.
---

# Windows Desktop Development

Identify the actual framework and version, Windows targets, packaging mode, app entry point, and user data locations from the project. Preserve its conventions and supported platforms. For cross-platform apps, isolate Windows behavior behind the existing platform boundary. Apply only the sections affected by the task.

## Trace the Windows behavior

- **Windows and input.** Check resizing, maximized and restored state, and high DPI. Use the framework's distinction between physical and logical pixels. Restore saved bounds inside an available monitor's work area, including after unplugging a display. Verify keyboard navigation, focus restoration after dialogs, accessible names, shortcuts, and readable text at the smallest supported window size.
- **Background work.** Keep blocking I/O and long computation off the UI thread. Use the framework's dispatcher for UI updates. Give each operation an owner and a cancellation or shutdown path. Coalesce repeated refreshes, ignore stale results, and prevent a timer or event subscription from multiplying when a window reopens. Handle offline, timeout, and resume without losing user input.
- **Lifecycle.** Distinguish close-to-tray, minimize, and actual exit according to the product. On exit, stop new work, cancel timers, finish critical writes safely, and release owned resources. Avoid affecting unrelated processes. Surface actionable errors with a recovery step and keep private data out of diagnostics.
- **Hybrid shells.** Trace the UI action through the native command boundary and back. Check payloads, errors, and capabilities on the native side. Keep native access narrow. For Tauri, inspect the installed version, registered commands, capability files, and WebView2 packaging choices before changing them. Reuse supported APIs and preserve the existing permission model.

## Protect data through installation and updates

- Resolve writable settings and caches using framework or Windows per-user paths. Preserve intentional portable mode. Separate bundled read-only resources from mutable data and avoid relying on the current directory. Account for spaces, Unicode paths, restricted folders, and a standard user account.
- Keep application identity and existing settings paths stable across upgrades. If a schema or location changes, test with a copy of prior-version data. Retain a recoverable original until the new data has been validated. Handle interrupted writes and retries without resetting user data.
- For distribution changes, inspect target architecture, bundled resources, runtime prerequisites, installer and update behavior. Exercise a clean start and an upgrade in an isolated profile or test environment when available. Avoid changes to a user's installed copy for testing.

## Verify the changed path

Choose checks that expose likely failures. For example, start a refresh, trigger another, close mid-request, reopen, and check for stale results or duplicate jobs. For UI changes, exercise relevant scales such as 100% and 150% when available. Report which Windows build, runtime, and artifact were actually tested. Distinguish browser previews, native window runs, development builds, and installed builds. Identify untested desktop behavior explicitly.
