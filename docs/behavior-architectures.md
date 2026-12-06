---
layout: page
title: BehaviorArchitectures
description: Structure FTC robot behavior with state machines, command frameworks, and behavior trees.
eyebrow: Library reference
permalink: /docs/behavior-architectures/
repository: https://github.com/shlok-k720/BehaviorArchitectures
toc:
  - title: Overview
    anchor: overview
  - title: Modules
    anchor: modules
  - title: Installation
    anchor: installation
  - title: Quick start
    anchor: quick-start
  - title: Choosing an architecture
    anchor: choosing-an-architecture
  - title: Versions and changelog
    anchor: versions-and-changelog
previous:
  title: FTCUtils
  url: /docs/ftcutils/
next:
  title: FtcAutoPark
  url: /docs/ftc-auto-park/
---

## Overview

BehaviorArchitectures is a set of libraries for expressing robot behavior using different control-flow models. It includes a separate FTC integration module. Shared `Blackboard` and logger utilities are provided by FTCUtils in recent releases.

## Modules

| Module | Purpose |
| --- | --- |
| `fsm` | Switch/case state machines advanced with `update()`. |
| `cmd1` | Command-based framework with an Ivy-style, WPILib v2 lifecycle on the current default branch. |
| `behaviorTrees` | Behavior-tree nodes for composing behavior. |
| `ftc` | FTC OpMode integration and `ArchitectureManager` for running supported architectures. |

The module set changes across releases. In `v0.2.4`, `ftc` exposes `fsm`, `cmdlib`, and `behaviorTrees`; the current default branch uses `cmd1`. Match your dependency version to the API you are reading.

## Installation

Add JitPack to your dependency repositories using the [installation guide]({{ '/docs/installation/' | relative_url }}). This example uses the `v0.2.4` release:

```groovy
// TeamCode/build.gradle
dependencies {
    implementation 'com.github.shlok-k720.BehaviorArchitectures:ftc:v0.2.4'
}
```

This release's `ftc` module exposes `fsm`, `cmdlib`, and `behaviorTrees`. Check the [release](https://github.com/shlok-k720/BehaviorArchitectures/releases/tag/v0.2.4) and [JitPack status](https://jitpack.io/#shlok-k720/BehaviorArchitectures) before installing. The upstream default branch may not match the released module names.

## Quick start

1. Decide which behavior model fits the job before adding architecture-specific classes.
2. Add the `ftc` artifact if you need OpMode integration; use a lower-level module only when its API suits your project.
3. Sync Gradle and build.
4. Follow the [upstream README](https://github.com/shlok-k720/BehaviorArchitectures#readme) and examples for exact builders, lifecycle calls, and version-specific imports.

The FTC `ArchitectureManager` is the integration entry point described by the project. Its implementation changes with the underlying architecture modules, so use the README and source for exact initialization and update order.

## Choosing an architecture

| Model | A good fit when | Module |
| --- | --- | --- |
| State machine | The robot has a small set of explicit states and transitions. | `fsm` |
| Commands | Actions need a command lifecycle and can be composed into robot routines. | `cmd1` on the default branch; `cmdlib` in `v0.2.4`. |
| Behavior tree | Decisions should be composed from reusable nodes and evaluated as a tree. | `behaviorTrees` |

These are starting points, not hard rules. Review each module's examples and lifecycle contract before mixing models in one OpMode.

## Versions and changelog

Read the [release notes](https://github.com/shlok-k720/BehaviorArchitectures/releases) and [changelog](https://github.com/shlok-k720/BehaviorArchitectures/blob/main/CHANGELOG.md). In recent versions, the old `util` module was removed and shared state/logging moved to FTCUtils; consult the release notes before migrating imports or dependencies.
