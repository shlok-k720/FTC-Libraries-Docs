---
layout: page
library: behavior-architectures
topic: index
permalink: /docs/behavior-architectures/
title: BehaviorArchitectures
description: Organize FTC robot logic with state machines, commands, and behavior trees.
---

BehaviorArchitectures is one library that puts three ways of expressing robot behavior under one roof: behavior trees, a command-based framework, and switch/case state machines — plus an FTC integration module that runs all three from a single OpMode entry point.

The three models share the same supporting pieces. Shared state and logging (`Blackboard`, `Logger` / `LogSystem`) live in [FTCUtils]({{ '/docs/ftcutils/' | relative_url }}) under `com.rmsftc.utils.*`; every module in this library reads and writes the same board, so a tree can set a value a state machine reads, and a command can react to it. The FTC module's `ArchitectureManager` ties the three together with one shared blackboard, one scheduler, and one `tickAll()` call per loop.

The examples here target the `v0.2.4` tag, where the command module is `cmdlib`; `cmd1` on the default branch is not a drop-in substitute for those examples.
{: #overview}

## Modules

| Module | JitPack artifact | Package | Purpose |
| --- | --- | --- | --- |
| `behaviorTrees` | `behaviorTrees` | `com.rmsftc.bttree` | Behavior-tree nodes: sequences, selectors, parallel, decorators, timeout/retry/repeat. The nodes only — the builders live in `ftc`. |
| `cmdlib` (`v0.2.4`) / `cmd1` (`main`) | `cmdlib` / `cmd1` | `com.rmsftc.cmdlib` / `com.rmsftc.cmd1` | Command-based framework with an Ivy-style, WPILib v2 lifecycle: scheduler, groups, selectors, decorators, triggers. |
| `cmd2` | `cmd2` | `com.rmsftc.cmd2` | Second command framework, based on WPILib commands v3. Early sketch — not ready to use. |
| `fsm` | `fsm` | `com.rmsftc.fsm` | Switch/case state machines, tick-driven via `update()`, with Java and Kotlin builders and built-in cases mirroring the command leaf commands. |
| `ftc` | `ftc` | `com.rmsftc.ftc` | FTC OpMode integration: `ArchitectureManager`, `ArchitecturalOpMode`, `ArchitectureConverter`, `ArchitectureDaemon`, and the `Trees` / `StateMachines` / `CommandsBuilder` builders. Depends on `behaviorTrees`, `cmdlib` (`cmd1` on `main`), and `fsm`. |

The `ftc` artifact brings in `behaviorTrees`, `cmdlib`, and `fsm` transitively (they are `api` dependencies), plus FTCUtils `ftc` (`v0.1.2`). Most robot projects depend on `ftc` only and get the rest for free. Depend on a lower-level module directly only when you want that model without the FTC integration — for example, `behaviorTrees` alone in a JVM test harness.

## Pure JVM core, Android only at the edge

`behaviorTrees`, `cmdlib`/`cmd1`, `cmd2`, and `fsm` are plain JVM modules (Java 1.8, Kotlin 2.1.20) with no FTC SDK dependency, so their logic can be unit-tested on a desktop JVM before it ever runs on a robot. Only `ftc` is an Android library, and it compiles against the FTC SDK 12.0.0 as `compileOnly` — your robot project provides the SDK runtime. `ftc` targets minSdk 24, so library code uses plain `long` milliseconds for durations instead of `java.time.Duration`.

## The `cmdlib` → `cmd1` rename

The command module used to be called `cmdlib` (`com.rmsftc.cmdlib`). On the current default branch it is renamed to `cmd1` (`com.rmsftc.cmd1`); the old `cmdlib` module was deleted on December 3, 2026, and the rename is recorded in the repo's `CHANGELOG.md` under Unreleased. **No tagged release contains `cmd1` yet** — the latest release, `v0.2.4`, still ships `cmdlib`. Match your dependency version to the API you are reading:

- `v0.2.4` and earlier: module `cmdlib`, package `com.rmsftc.cmdlib`.
- Default branch (`main`, after December 3, 2026): module `cmd1`, package `com.rmsftc.cmd1`. Only the Gradle project/artifact name and the package changed; the command API itself did not.

## Not the same as BehaviorTrees

Do not confuse this library with [BehaviorTrees](https://github.com/shlok-k720/BehaviorTrees), a separate, earlier repo by the same author that contains *only* behavior trees (`core` + `ftc` modules). BehaviorArchitectures absorbed that tree implementation as its `behaviorTrees` module (in v0.2.0) and added commands, state machines, and the combined FTC integration. If you only need trees and nothing else, either repo works; if you want trees *and* commands or state machines sharing one blackboard, use BehaviorArchitectures.

## Where to start

- [Installation]({{ '/docs/behavior-architectures/installation/' | relative_url }}) — add the JitPack dependency.
- [Choosing an architecture]({{ '/docs/behavior-architectures/choosing-an-architecture/' | relative_url }}) — which model fits your problem.
- [Quick start]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}) — run a two-state machine on the JVM.
- [ArchitectureManager]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}) — the one entry point that runs all three models together.
- [Changelog]({{ '/docs/behavior-architectures/changelog/' | relative_url }}) — what changed in each release, and what is unreleased on `main`.

## Used in a real robot

Team 20373 RMS Chimera's FTChimera robot code depends on this library, where it replaced the earlier Ivy-based command setup. The behavior-tree auto and the command-based routines in that codebase run through `ArchitectureManager`.
