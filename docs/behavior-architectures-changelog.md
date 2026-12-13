---
layout: page
library: behavior-architectures
topic: changelog
permalink: /docs/behavior-architectures/changelog/
title: Changelog
description: What changed in each version.
---

The latest release is **v1.0.1**, from December 12, 2026. That is the version these pages describe, and the version you should install.


For the full list, see the [changelog in the repository](https://github.com/shlok-k720/BehaviorArchitectures/blob/v1.0.1/CHANGELOG.md) and the [release notes](https://github.com/shlok-k720/BehaviorArchitectures/releases).

## Not released yet

- The command part of the library is being renamed from `cmdlib` to `cmd1`. When that version is released, you will need to change your imports from `com.rmsftc.cmdlib` to `com.rmsftc.cmd1`. Nothing else about how commands work changes.
- A new part called `cmd2` was added on December 4, 2026. It is an early sketch of a second way to write commands. It is not finished and not ready to use. Do not build robot code on it.

## v1.0.3 — December 12, 2026

- Audit fix release: `parseFile` works on API 24; scheduler conflicts are atomic; static state resets between OpModes; OpMode exception/stop safety; suspend/resume semantics; actor respawn and supervisor tick restart; GOAP executes its plan with no-plan backoff; DSL repeat/check fixes; Kotlin layers for GOAP and cmd2; 814 tests.

## v1.0.2 — December 12, 2026

- Kotlin actor DSL: `onMessage<...>` replaces the `on<...>` extension (the member `on()` shadowed it, so it never compiled).
- Kotlin `become { }` / `becomeStacked { }` handler-table lambdas.

## v1.0.1 — December 12, 2026

- Default commands/streams start on their own (setting one registers the subsystem).
- `Stream.subscribe(command)` schedules a command on each value change; bare `Command` gained `schedule()`/`cancel()`/`isScheduled()`.
- GOAP `maxCost` on goals: reject plans over budget.
- Dataflow Kotlin layer: `node { }`, `booleanNode { }`, `.value`, operators.
- Actors: `Behavior` handler table, `Actors.spawn(name, behavior)`, Kotlin `actor { }` DSL, and `Supervisor` (named children, tell/broadcast, restart).
- Text scripts: configurable `ScriptSyntax`, `parseFile`, `check()`, HTML editor, `.auto` IDE support.

## v1.0.0 — December 12, 2026

- New `cmd2` module: a stream-oriented command framework. Streams are values that update every loop, and actions are built from them. See [Streams]({{ '/docs/behavior-architectures/streams/' | relative_url }}).
- New `dataflow` module: wire sensor values through math, filters, and PID. See [Dataflow]({{ '/docs/behavior-architectures/dataflow/' | relative_url }}).
- New `actors` module: parts of the robot that talk by messages. See [Actors]({{ '/docs/behavior-architectures/actors/' | relative_url }}).
- New `goap` module: autos that plan their own steps. See [GOAP]({{ '/docs/behavior-architectures/goap/' | relative_url }}).
- The manager now ticks streams, actors, dataflow, and GOAP agents too, and `manager.wireLogging()` sends module logs into the FTCUtils logger.
- Command classes moved from `com.rmsftc.cmdlib` to `com.rmsftc.cmd1`. Update your imports.
- Uses FTCUtils v0.1.4.

## v0.2.4 — November 24, 2026

- Tree timeouts can now use a fake clock in tests, so you can test a timeout without actually waiting.
- Fixed out-of-date names in the README files. They now point to FTCUtils (`com.rmsftc.utils`) where shared values and logging live.
- Added a warning in the code that nothing runs the default scheduler for you. If you schedule commands on it, your OpMode must call `execute()` once per loop.
- Noted in the code that resetting the manager also removes triggers and event listeners, so you must add them again afterward.
- Fixed a possible threading problem with the optional every-loop runner that can run the manager for you.

## v0.2.3 — November 23, 2026

- Updated the FTCUtils version this library uses, from v0.1.1 to v0.1.2. The older version had a bug that stopped some every-loop code from being found and run. No changes to how you use this library.

## v0.2.2 — November 23, 2026

- Fixed the online build, which was failing before it started because it asked for a Java version the build service does not have. No changes to how you use this library.

## v0.2.1 — November 22, 2026

- The old `util` part of the library is gone. Shared values and logging moved to [FTCUtils](https://github.com/shlok-k720/FTCUtils). If your code imports `com.rmsftc.util`, change it to `com.rmsftc.utils`. The code itself works the same way.
- Button triggers and command timing now use the clock from FTCUtils.
- Added an optional way to let FTCUtils run the manager for you every loop, instead of calling `tickAll()` yourself. If you do not set it up, nothing changes.
- Fixed build problems with newer Kotlin versions, and fixed the tests so they run against the real FTC code.

## v0.2.0 — November 7, 2026

The first full release.

- Behavior trees, brought over from the earlier BehaviorTrees library, with new node types: flip success and failure, turn failure into success, retry after failure, repeat after success, and try choices in order without interrupting the one that is running. Also added ways to print a tree and check its nodes while testing.
- Commands: run actions, stop two actions from using the same mechanism at once, combine actions into groups, and run actions from buttons.
- State machines: steps you move between, with ready-made steps for waiting, repeating, and printing.
- Shared values and logging, shared by all three tools. (These later moved to FTCUtils in v0.2.1.)
- The manager that runs everything together, the shortcut OpMode that wires up the loop for you, and a way to convert a routine from one tool to another, such as running a state machine as a command.
- All times are plain milliseconds, like `waitMs(500)`, everywhere in the library.

## v0.1.0 — November 5, 2026

The first published version. It had the core behavior-tree nodes, shared values with callbacks, logging, and the FTC part of the library. MIT license.

Next, go back to the start: [BehaviorArchitectures]({{ '/docs/behavior-architectures/' | relative_url }}).
