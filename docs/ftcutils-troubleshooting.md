---
layout: page
library: ftcutils
topic: troubleshooting
permalink: /docs/ftcutils/troubleshooting/
title: Troubleshooting
description: Diagnose unresolved artifacts, missing geometry classes, and loop timing.
---

| Symptom | Check |
| --- | --- |
| Gradle cannot find the artifact | Verify the tag, artifact name, and [JitPack build](https://jitpack.io/#shlok-k720/FTCUtils). The group is `com.github.shlok-k720.FTCUtils` and the artifacts are `core`, `telemetry`, and `ftc` at `v0.1.3`. All four tags report `ok` on JitPack. |
| Sloth fails to resolve | Add Dairy Foundation to the dependency repositories used by Gradle. The `ftc` artifact depends on Sloth 0.3.2, which is published on `https://repo.dairy.foundation/releases`, not Maven Central. |
| Pedro types fail to load | Verify the consumer supplies compatible Pedro core; FTCUtils does not bundle it. Pedro core 3.0.2 is a `compileOnly` dependency of `core` and `ftc` — do not add a second, mismatched Pedro version just to satisfy an import. |
| FTC SDK classes fail to resolve | The `ftc` artifact compiles against FTC SDK 12.0.0 as `compileOnly`; the robot app supplies the SDK. |
| Drive demand has no effect | Confirm the wrapper is updated and `dtSeconds` is in seconds. `setPower` / `drive` only store a target — `update(dtSeconds)` is what moves the motors. |
| `ClockManager.getDtSeconds()` is always `0` | The daemon is not running. `DaemonManager` only registers daemons; the consumer must execute them each loop (see [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }})). The first run after a reset also reports `dt = 0` by design. |
| Field-centric drive goes the wrong way | You are on a version before `v0.1.3`, or the heading sign/origin is wrong. `v0.1.3` fixed the rotation to `−heading`; the heading must be the robot's field-frame heading in radians, increasing counter-clockwise, `0` facing field forward. |
| A controller pushes the wrong way | `evaluate(setpoint, input)` takes the measured input, not a precomputed error — the library computes `error = setpoint - input`. `v0.1.3` fixed the I-term, D-term, and piecewise selection to follow that contract; earlier versions treated the second argument as the error. |
| A filter lags or starts with old data | Review window size and whether its state is reset at the start of each run. Use one `FilterState` per signal, and reset it (which also resets a stateful wrapped filter) between runs. |
| `Blackboard.get` throws `ClassCastException` | One value type per key. A key written as a `Double` cannot be read as an `Integer`; use `getIfPresent` for a type-checked read that returns `null` instead of throwing. |
| A `Var.set` throws | Either the variable was locked with `makeFinal()` (`IllegalStateException`) or a validator rejected the value (`IllegalArgumentException` listing the failed validators). The initial value is never validated — only later `set()` calls are. |
| `Matrix.inverse()` throws | The matrix is not square or is singular (pivot below `1e-12`). `determinant()` returns `0.0` for a singular matrix instead of throwing. |
| `Statistics` throws on a small sample | Every function throws `IllegalArgumentException` on an empty array; the sample variants need at least 2 values. A single `NaN` sample also makes the result `NaN`. |
| A config field is `null` in `defaults()` | Fields must be assigned in `defaults()`, not at declaration — `defaults()` runs from the superclass constructor, before field initializers run. |
| A daemon runs twice per loop | Registration is not deduplicated: scanning a class twice registers its daemons twice. |

When upgrading, verify both the [source release](https://github.com/shlok-k720/FTCUtils/releases) and the artifact you deploy. Recheck heading orientation and controller inputs if migrating from an earlier version — those are the two behavior changes in `v0.1.3` most likely to bite.
