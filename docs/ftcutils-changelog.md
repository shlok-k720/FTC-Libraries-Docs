---
layout: page
library: ftcutils
topic: changelog
permalink: /docs/ftcutils/changelog/
title: Changelog
description: What changed between FTCUtils tags and where to find release notes.
---

The repository publishes a GitHub Release for every tag, with notes — see the [releases page](https://github.com/shlok-k720/FTCUtils/releases). `v0.1.3` is the current version and also the tip of `main`; there are no newer commits on `main`.

| Version | Date | Notable changes |
| --- | --- | --- |
| [v0.1.3](https://github.com/shlok-k720/FTCUtils/releases/tag/v0.1.3) | 2026-11-24 | **Current.** Fixed `MecanumDrive.driveFieldCentric` rotating the wrong way (it used R(+heading); Pedro uses R(−heading)) — it now delegates to `DriveVector`. Fixed the `Controller` error contract: the I-term, D-term, and `PiecewiseController` treated `evaluate()`'s second argument as the error, but the contract says it is the input; all three now compute `error = setpoint - input`. Fixed `Clock.SYSTEM.nowNanos()` drifting by ±1 ns because the unit conversion round-tripped through base units; same-unit conversions now short-circuit. Documented that `DaemonManager` ordering is unspecified and consumers must sort by name. |
| [v0.1.2](https://github.com/shlok-k720/FTCUtils/releases/tag/v0.1.2) | 2026-11-23 | Fixed discovery of Java daemon methods with primitive `void` returns (`DaemonFinder` compared the return type against boxed `Void.class`; it now accepts both `void` and `Void`). Moved all dependency and plugin versions into `gradle/libs.versions.toml`; removed the Java 21 daemon JVM pin (it broke JitPack builds); added the Dairy repository for Sloth. |
| [v0.1.1](https://github.com/shlok-k720/FTCUtils/releases/tag/v0.1.1) | 2026-11-22 | Moved `Clock` from the `ftc` module to `core` (`com.rmsftc.utils.Clock`), so pure-JVM code can take a `Clock` instead of a raw `Supplier<Long>`. `ClockManager` now uses the core `Clock`. |
| [v0.1.0](https://github.com/shlok-k720/FTCUtils/releases/tag/v0.1.0) | 2026-11-22 | First tagged release: `core`, `telemetry`, and `ftc` complete — units, `Blackboard`/`Logger` equivalents, Pedro geometry, the selection flow, `Clock`/`Storage`, `SmartMotor`/`MecanumDrive`, and daemons. |

When upgrading, verify both the [source release](https://github.com/shlok-k720/FTCUtils/releases) and the artifact you deploy. Recheck heading orientation and controller inputs if migrating from an earlier version.

## Migration notes

- **From `v0.1.2` to `v0.1.3`:** field-centric driving now rotates the opposite way (correctly), and PID / piecewise controllers now compute error from the setpoint and input. If your robot drove field-centric backwards or your I/D terms behaved oddly before, the upgrade fixes it — but any workaround you added for the old behavior (a negated heading, a precomputed error) must come out, or it will now double-correct.
- **From `v0.1.1` to `v0.1.2`:** if a `@FTCDaemon` method declared as a plain `public static void` was silently not registering, this release fixes it.
- **From `v0.1.0` to `v0.1.1`:** `Clock` moved packages (`com.rmsftc.utils.ftc` → `com.rmsftc.utils`); update imports.
