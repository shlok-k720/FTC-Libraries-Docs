---
layout: page
library: ftcutils
topic: index
permalink: /docs/ftcutils/
title: FTCUtils
description: Math, control, telemetry, and FTC hardware utilities.
---

FTCUtils provides reusable building blocks rather than a robot framework. It is split into three artifacts so you only take what you need: `core` is pure JVM math, control, and shared state that runs and tests without Android; `telemetry` adds log sinks and pre-autonomous selection menus; `ftc` adds the FTC-facing pieces — motors, drivetrain, storage, and daemons. Pick the module for the task, then look up individual APIs in the topic directory below. The reference is scoped to `v0.1.3` unless noted otherwise.
{: #overview}

## At a glance

| Artifact | What it contains | Runs without Android? |
| --- | --- | --- |
| `core` | Math, statistics, matrices, units, Pedro-compatible geometry, filters, Kalman filters, controllers, configuration, blackboard, clocks, logging | Yes |
| `telemetry` | Log sinks, selection menus, HTML helpers | Yes |
| `ftc` | Daemons, `SmartMotor` / `MecanumDrive`, storage, lifecycle hooks, FTC telemetry | No |

`ftc` exposes `core` and `telemetry` as API dependencies, so depending on `ftc` brings in all three. The library is written in Java and Kotlin, targets Java 8, and uses JUnit 5 tests in `core` and `telemetry`.

Version `v0.1.3` (2026-11-24, commit `a835786e`) is both the latest tag and the tip of the repository's `main` branch. It is published on JitPack as `com.github.shlok-k720.FTCUtils:core|telemetry|ftc:v0.1.3`; see [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}).

## Where to start

- New to the library: [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}) then [Quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}) — verify the dependency with a pure calculation before touching hardware.
- Choosing an artifact: [Modules]({{ '/docs/ftcutils/modules/' | relative_url }}).
- Pure calculations: [Math and angles]({{ '/docs/ftcutils/math/' | relative_url }}), [Statistics]({{ '/docs/ftcutils/statistics/' | relative_url }}), [Matrices]({{ '/docs/ftcutils/matrices/' | relative_url }}), [Units]({{ '/docs/ftcutils/units/' | relative_url }}), [Pedro-compatible geometry]({{ '/docs/ftcutils/geometry/' | relative_url }}).
- Estimation and control: [Signal filters]({{ '/docs/ftcutils/filters/' | relative_url }}), [Kalman filters]({{ '/docs/ftcutils/kalman-filters/' | relative_url }}), [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}).
- Shared state and tuning: [Configuration and variables]({{ '/docs/ftcutils/configuration/' | relative_url }}), [Blackboard]({{ '/docs/ftcutils/blackboard/' | relative_url }}), [Clocks and elapsed time]({{ '/docs/ftcutils/clocks/' | relative_url }}).
- Telemetry and FTC: [Logging and telemetry]({{ '/docs/ftcutils/logging/' | relative_url }}), [Selection menus]({{ '/docs/ftcutils/selection-menus/' | relative_url }}), [Motors and mecanum drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}), [Persistent storage]({{ '/docs/ftcutils/storage/' | relative_url }}), [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }}).

## Conventions used across the library

- **Packages.** `core` lives under `com.rmsftc.utils` (`math`, `control`, `filter`, `config`, `blackboard`, `logger`, plus `math.units`); `telemetry` under `com.rmsftc.utils.telemetry`; `ftc` under `com.rmsftc.utils.ftc`.
- **`evaluate(setpoint, input)`.** The control and filter APIs take a setpoint and a *measured input*, not a precomputed error — the library computes `error = setpoint - input` itself. `v0.1.3` fixed the I-term, D-term, and piecewise selection to follow that contract.
- **Set, then update.** The FTC hardware wrappers split *demanding* from *applying*: `setPower` / `drive` only store a target, and `update(dtSeconds)` pushes it to the hardware once per loop.
- **Pedro is compile-only.** The geometry types extend Pedro Pathing types, but Pedro core 3.0.2 is a `compileOnly` dependency of `core` — your robot app supplies it, as it already does.
- **Upstream source of truth.** Signatures and examples here were checked against the `v0.1.3` source; where the upstream README does not show a wiring step, the page says so instead of guessing. The upstream repository is [shlok-k720/FTCUtils](https://github.com/shlok-k720/FTCUtils).
