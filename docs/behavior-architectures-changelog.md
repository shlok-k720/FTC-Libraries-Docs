---
layout: page
library: behavior-architectures
topic: changelog
permalink: /docs/behavior-architectures/changelog/
title: Changelog
description: Track release changes that affect dependencies and behavior.
---

Latest release: **v0.2.4** (November 24, 2026). `VERSION_NAME` in `gradle.properties` is `0.2.4`, and the JitPack group is `com.github.shlok-k720.BehaviorArchitectures`. Main has moved on since — latest commit at the time of writing is `0de21161` (December 4, 2026) — but there is no release after v0.2.4 yet, so the unreleased changes below (notably the `cmdlib` → `cmd1` rename) are only on `main`.

See the [upstream changelog](https://github.com/shlok-k720/BehaviorArchitectures/blob/v0.2.4/CHANGELOG.md) for fixes and migration details. Do not assume the default branch has the same command artifact or API as a release tag.

## Unreleased (on `main` after v0.2.4)

- The `cmdlib` module is renamed to `cmd1` (JitPack artifact `com.github.shlok-k720.BehaviorArchitectures:cmd1`), and the package is renamed with it: `com.rmsftc.cmdlib` → `com.rmsftc.cmd1`. Consumers must update their imports; only the Gradle project/artifact name changed besides the package.
- New `cmd2` module added (December 4, 2026), reserved for the second command framework — it holds an early WPILib commands-v3-based sketch; its own placeholder class says the framework has not been designed yet. The `ftc` module does not depend on it.

## v0.2.4 — 2026-11-24

- `TimeoutNode` now takes a nanosecond `Clock` (default `Clock.SYSTEM`) instead of calling `System.nanoTime()` directly, so tests can drive it with a fake clock instead of sleeping. Source-compatible: the clock is a defaulted last constructor parameter.
- READMEs referenced the deleted `util` module and the nonexistent `com.rmsftc.ftcImpl` package; all references now point at FTCUtils (`com.rmsftc.utils.*`) and `com.rmsftc.ftc.*`.
- `IScheduler.instance` KDoc now warns that nothing in this library ticks the default scheduler, so commands scheduled through it (via `Trigger`, `ProxyCommand`, `ScheduleCommand`, or `ICommand.schedule`) never execute unless the OpMode ticks it itself.
- `ArchitectureManager.resetAndInitialize()` KDoc now notes that triggers and scheduler event listeners are dropped along with the old scheduler.
- `ArchitectureDaemon.manager` is now `volatile`: registration may run on the OpMode thread while the daemon reads it on the daemon loop.

## v0.2.3 — 2026-11-23

- Bumped the FTCUtils dependency from v0.1.1 to v0.1.2. FTCUtils v0.1.1's `DaemonFinder` rejected daemon methods declared with primitive `void` return (it compared against boxed `Void.class`), which broke Sloth scanning of FTCUtils' own `ClockManager.daemon()` and this library's `ArchitectureDaemon.daemon()`. v0.1.2 accepts both `void` and `Void`, so those daemons register correctly again. No API changes in this library.

## v0.2.2 — 2026-11-23

- JitPack builds failed before starting: `gradle/gradle-daemon-jvm.properties` pinned the Gradle daemon to Java 21, which JitPack's build images do not provide. The file is removed; the daemon now runs on the JDK that launches Gradle (17 on JitPack, your local JDK on your machine). No API or behavior changes from 0.2.1.

## v0.2.1 — 2026-11-22

- The `util` module is gone, replaced by [FTCUtils](https://github.com/shlok-k720/FTCUtils) (`com.github.shlok-k720.FTCUtils:core:v0.1.0` for `behaviorTrees`/`cmdlib`/`fsm`, `...:ftc:v0.1.0` for `ftc`, which brings core + telemetry transitively). The `Blackboard` and `Logger`/`LogSystem` now live in `com.rmsftc.utils.*` with the same API; imports changed from `com.rmsftc.util.*` to `com.rmsftc.utils.*`. The log caption constants moved out of `Logger` into a per-module `Captions` class (`com.rmsftc.bttree.Captions`, `com.rmsftc.fsm.Captions`, `com.rmsftc.cmdlib.Captions`) with the same names and values.
- `cmdlib`: trigger debouncing and scheduler timing now use FTCUtils `Clock` instead of `Supplier<Long>`.
- Version management is centralized in `gradle/libs.versions.toml` for all dependencies and plugins.
- `ftc`: `ArchitectureDaemon` added — optional daemon-driven ticking. Register an `ArchitectureManager` once and FTCUtils' daemon loop ticks it (alongside e.g. `ClockManager`); unregistered, it is a no-op and OpModes keep ticking manually as before.
- `ftc`: FIR/compiler instability from Kotlin metadata mismatch is avoided by relaxing metadata version checks for SDK-side dependencies.
- `ftc` tests: unit tests now compile and run against the required SDK runtime classes (including telemetry) without `NoClassDefFoundError`.

## v0.2.0 — 2026-11-07

First tagged release of BehaviorArchitectures (tag `v0.2.0`).

- `behaviorTrees` module (from BehaviorTrees v0.1.0): `InverterNode`, `SucceederNode`, `RetryNode`, `RepeatNode`, and `FallbackNode` decorators / nodes, with builder methods in both `JavaBuilder` and `KotlinBuilder`; `ParallelPolicy.ANY_SUCCESS` and `ParallelPolicy.atLeast(n)` threshold policy; `Blackboard.getIfPresent()`, `removeValue()`, `removeCallbacks()`, and `putIfAbsent()`; `NodeStatus.isTerminal()` / `isRunning()` helpers; `BehaviorNode.children()`, `forEachNode()`, and `toTreeString()` for inspecting and debugging trees; `JavaBuilder.action(name, tick)` tick-only overload.
- `cmdlib`: Ivy-style command framework (WPILib v2 lifecycle, untyped token requirements, no subsystems): `Scheduler` with priority and interruption behavior, groups, selectors, decorators, triggers, and `Commands` factories.
- `fsm`: standalone switch/case state machines, tick-driven via `update()`, with Java and Kotlin builders and built-in cases mirroring the `cmdlib` commands.
- `util`: `Blackboard` and `Logger` / `LogSystem`, shared by all modules.
- `ftc`: `ArchitectureManager` — one entry point for trees, machines, and commands (shared blackboard, one scheduler, one `tickAll()`), holding the `Trees`, `StateMachines`, and `CommandsBuilder` builders; `ArchitectureConverter` to convert between all three architectures; `ArchitecturalOpMode`, a `LinearOpMode` base class that runs everything through one manager; `CommandsBuilder` and `ArchitectureManager.commands { }` for building and scheduling commands in the manager.
- `TreesManager`, removed in favor of `ArchitectureManager` (which covers trees plus machines and commands) and `ArchitecturalOpMode`.
- `java.time.Duration` is not used in library code (ftc minSdk 24): durations are plain `long` milliseconds throughout (`WaitCommand`, `withTimeout`, `waitMs`, `debounce`, `TimeoutNode`).
- `Logger.log()` returns early when no loggers are attached, skipping the timestamp and iteration on every node tick.

## v0.1.0 — 2026-11-05

First published release (JitPack build verified for `core` and `ftc`).

- Core behavior-tree nodes: `ActionNode`, `ConditionNode`, `SequenceNode`, `ReactiveSelectorNode`, `ParallelNode` (`JOIN` / `SUCCESS` / `FAILURE`), `TimeoutNode`.
- `JavaBuilder` and `KotlinBuilder` DSLs, typed `Blackboard` with callbacks, and static `Logger` / `LogSystem` lifecycle logging.
- `ftc` module (Android library, FTC SDK 12.0.0 `compileOnly`).
- MIT license.

Read the full [release notes](https://github.com/shlok-k720/BehaviorArchitectures/releases) and [changelog](https://github.com/shlok-k720/BehaviorArchitectures/blob/main/CHANGELOG.md).
