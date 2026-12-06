---
layout: page
library: ftcutils
topic: modules
permalink: /docs/ftcutils/modules/
title: Modules
description: Choose between pure JVM utilities, telemetry, and Android integration.
---

| Artifact | Use it for | Runs without Android? |
| --- | --- | --- |
| `core` | Math, filters, controllers, configuration, shared state, and clocks | Yes |
| `telemetry` | Log sinks, menus, and output formatting | Yes |
| `ftc` | Motors, drivetrain, FTC telemetry, storage, and daemon hooks | No |

`ftc` exposes both `core` and `telemetry`; do not add them again just to use their APIs. Pedro-backed geometry in `core` is a special case: Pedro is a compile-only dependency, so consumers of those types must supply it.

## `core` — `com.github.shlok-k720.FTCUtils:core:v0.1.3`

A plain JVM library (Java 8 source/target, Kotlin 2.1.20, JUnit 5 tests). It contains no Android or FTC SDK types, so it runs in unit tests, desktop tools, and simulations.

| Package | Contents |
| --- | --- |
| `com.rmsftc.utils.math` | `MathUtils`, `Statistics`, `Matrix`, `MathOperand` |
| `com.rmsftc.utils.math.units` (+ `basic`) | `NumericalValue`, `NumericalUnit`, `AngleUnit`, `DistanceUnit`, `TimeUnit`, `NumberUnit` |
| `com.rmsftc.utils.math` (geometry) | `Pose`, `Vector`, `Vector2D` (Pedro-compatible) |
| `com.rmsftc.utils` | `DriveVector`, `Clock`, `Enums` (`AllianceColor`, `RobotMode`, `MatchMode`) |
| `com.rmsftc.utils.filter` | `Filter`, `FilterState`, `KalmanFilter`, `ExtendedKalmanFilter` |
| `com.rmsftc.utils.control` | `Controller`, `PiecewiseController`, `Limiter`, `LimiterConfig`, `PidConfig` |
| `com.rmsftc.utils.config` (+ `vars`, `vars.kt`) | `Configuration`, `IConfiguration`, `Configurator`, `Val`, `Var`, `Section`, `Validator`, `Validation`, `Modifier`, `Variables` |
| `com.rmsftc.utils.blackboard` | `Blackboard`, `BlackboardCallback` |
| `com.rmsftc.utils.logger` | `Logger` (static event bus), `LogSystem` |

The Kotlin standard library is an `api` dependency of `core` (Kotlin types appear in its public API, e.g. `LimiterConfig`), so it reaches consumers automatically. Pedro core 3.0.2 is `compileOnly`: the geometry types (`Pose`, `Vector`, `Vector2D`, `DriveVector`) extend Pedro types, but the library does not bundle Pedro — see [Pedro-compatible geometry]({{ '/docs/ftcutils/geometry/' | relative_url }}).

## `telemetry` — `com.github.shlok-k720.FTCUtils:telemetry:v0.1.3`

Also a plain JVM library (Java 8, Kotlin 2.1.20, JUnit 5 tests), with no FTC dependency. It holds the text-output side of logging and the pre-autonomous menu system.

| Package | Contents |
| --- | --- |
| `com.rmsftc.utils.telemetry` | `Logger` (text-output interface), `SystemLogger`, `StringLogger`, `MultipleLogger`, `DisplayFormat`, `Strings` |
| `com.rmsftc.utils.telemetry.html` | `AdvancedLogger`, `Html`, `HtmlLogger` |
| `com.rmsftc.utils.telemetry.selection` | `Question`, `Choices`, `AnswerChoice`, `EnumChoices`, `Select`, `Prompter` |

Use it when you want the telemetry API (for example, menus rendered to FTC Dashboard HTML) without the FTC hardware integration in `ftc`. The `ftc` module's `TelemetryLogger` and `GamepadMenu` build on these types.

## `ftc` — `com.github.shlok-k720.FTCUtils:ftc:v0.1.3`

An Android library (`compileSdk` 30, `minSdk` 24, namespace `com.rmsftc.utils.ftc`). It declares `api` dependencies on `core` and `telemetry`, so depending on `ftc` brings in all three artifacts.

| Package | Contents |
| --- | --- |
| `com.rmsftc.utils.ftc` | `DaemonManager` (Sinister-scanned `@FTCDaemon` registration) |
| `com.rmsftc.utils.ftc.daemons` | `FTCDaemon`, `Daemon`, `ClockManager` |
| `com.rmsftc.utils.ftc.hardware` (+ `drivetrain`) | `SmartMotor`, `MecanumDrive` |
| `com.rmsftc.utils.ftc.telemetry` | `TelemetryLogger`, `GamepadMenu` |
| `com.rmsftc.utils.ftc.utils` | `Storage`, `Value`, `Hooks` |

Dependency notes, all from the module's `build.gradle.kts` at `v0.1.3`:

- **FTC SDK 12.0.0 is `compileOnly`** (RobotCore, Hardware, FtcCommon bundle). The robot app supplies the SDK; the library never bundles it.
- **Pedro core 3.0.2 is `compileOnly`** here too.
- **Sloth 0.3.2 and jnanoid 2.0.0 are `implementation` dependencies** of `ftc`. Sloth comes from the Dairy Foundation repository, so consumers of the `ftc` artifact must add `https://repo.dairy.foundation/releases` — see [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}).
- The Kotlin standard library is an `api` dependency, as in the other modules.

## Choosing

- **Pure logic, tests, or a desktop tool:** `core`, plus `telemetry` if you need log sinks or menus.
- **TeamCode / robot code:** `ftc` alone — it pulls in the other two. Do not also declare `core` or `telemetry`; duplicate declarations risk version skew.
- **You only use geometry:** `core` is enough, but you must still declare Pedro core 3.0.2 yourself, because it is compile-only.
