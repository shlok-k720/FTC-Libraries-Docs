---
layout: page
title: FTCUtils
description: Reusable building blocks for FTC robot code, from pure JVM math to FTC hardware helpers.
eyebrow: Library reference
permalink: /docs/ftcutils/
repository: https://github.com/shlok-k720/FTCUtils
toc:
  - title: Overview
    anchor: overview
  - title: Modules
    anchor: modules
  - title: Installation
    anchor: installation
  - title: Quick start
    anchor: quick-start
  - title: Features
    anchor: features
  - title: Versions and changelog
    anchor: versions-and-changelog
next:
  title: BehaviorArchitectures
  url: /docs/behavior-architectures/
---

## Overview

FTCUtils is a collection of reusable utilities organized into pure JVM modules and an FTC-facing Android module. Use only the modules your robot needs; keep FTC SDK and Android dependencies out of code that can run as plain JVM logic.

## Modules

| Module | What it contains | Use it when |
| --- | --- | --- |
| `core` | Math, statistics, geometry, filters, controllers, configuration, shared state, logging, and clocks. | You need reusable robot logic that can be used and tested without Android. |
| `telemetry` | Logging, selection menus, and HTML helpers. | You need the telemetry API without FTC hardware integration. |
| `ftc` | FTC daemons, hardware helpers, storage, lifecycle hooks, and FTC telemetry integration. | Your code needs the FTC SDK or robot runtime. |

`ftc` exposes `core` and `telemetry` as API dependencies. Some geometry types interoperate with Pedro Pathing; see the upstream README for the required Pedro dependency and compatibility details.

## Installation

Add JitPack to your dependency repositories using the [installation guide]({{ '/docs/installation/' | relative_url }}). The example below uses the `v0.1.3` tag; confirm that the tag builds on JitPack before relying on it.

```groovy
// TeamCode/build.gradle
dependencies {
    implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.1.3'
}
```

The `ftc` artifact brings in `core` and `telemetry`. For a pure-JVM consumer, use the `core` artifact instead; if you need telemetry without the FTC integration, add the `telemetry` artifact. Check the [releases](https://github.com/shlok-k720/FTCUtils/releases), [JitPack status](https://jitpack.io/#shlok-k720/FTCUtils), and upstream module build files for the exact artifact and version.

## Quick start

1. Add the dependency to the **TeamCode** module, not just the root project.
2. Sync Gradle and build the project.
3. Import the class from the module you installed. The upstream [README](https://github.com/shlok-k720/FTCUtils#readme) lists packages and APIs by feature.
4. Keep library calls in the appropriate layer: pure calculations in `core`, SDK-specific integration in `ftc`.

The FTC-facing helpers do not automatically manage the robot loop. Follow the individual API contracts in the upstream source before calling update or lifecycle methods.

## Features

### Math and control

`MathUtils`, `Statistics`, and `Matrix` provide numerical helpers. Filters include low-pass, high-pass, moving-average, Kalman, and extended Kalman implementations. Controllers include proportional, integral, derivative, PID, and PIDF factories, alongside limiters and configuration types.

### Geometry and shared state

Geometry helpers wrap or extend Pedro Pathing types. `Blackboard` offers shared key-value state and callbacks; the logger module provides a log-event bus and sink interface.

### Telemetry and FTC integration

The telemetry module provides logger implementations, question-and-answer menus, and HTML formatting. The FTC module adds `SmartMotor`, `MecanumDrive`, persistent storage, event-loop hooks, daemons, and gamepad-driven menus.

## Versions and changelog

Review the [release notes](https://github.com/shlok-k720/FTCUtils/releases) and [tags](https://github.com/shlok-k720/FTCUtils/tags) before upgrading. Compare module APIs and dependency requirements against the exact release you use; the repository's default branch may contain changes that are not in a published tag.
