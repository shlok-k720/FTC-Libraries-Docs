---
layout: page
library: ftcutils
topic: changelog
permalink: /docs/ftcutils/changelog/
title: Changelog
description: What changed in each version of FTCUtils.
---

This page lists what changed in each version. The current version is `v0.4.0`. Full notes for every version are on the [releases page](https://github.com/shlok-k720/FTCUtils/releases).

## v0.4.0 — 2026-12-22 (current)

Six new helpers. Nothing breaks; everything below is additive.

- **SysId characterization:** measure a mechanism's feedforward
  gains (`kS`/`kV`/`kA`, optional gravity `kG`) with quasistatic and
  dynamic tests in both directions, from code or the dashboard
  SysId page. Safety limits are mandatory — position bounds unless
  explicitly waived for free-spinning mechanisms, power/voltage
  caps, timeouts, stall and loop watchdogs. Gains are in power
  units, with fit quality (R²/RMSE), warnings, paste-ready
  constants, and `applyTo(...)` for the controllers. See
  [SysId and motion profiling]({{ '/docs/ftcutils/sysid-and-profiling/' | relative_url }}).
- **Motion profiling:** trapezoid and jerk-limited S-curve
  profiles with unit-typed constraints (new `AccelerationUnit` /
  `JerkUnit`), correct moving and overshoot starts, and
  `ProfiledPositionController` / `ProfiledActuatorController`
  tracking with the SysId feedforward.
- **Pose estimator:** fuse Pinpoint-style odometry with
  AprilTag/Limelight fixes. Delayed fixes apply at capture time,
  an innovation gate rejects outliers, a clamp caps each
  correction, and `setEnabled(false)` falls back to pure odometry.
  `FusedLocalizer` wraps any Pedro localizer so the follower
  drives on the fused pose. See
  [Pose estimator]({{ '/docs/ftcutils/pose-estimator/' | relative_url }}).
- **New `:health` module:** preflight checklist, typed fault
  registry (mirroring into the logger's faults), and
  loop/stall/stale monitors, wired through `HealthSystem` with a
  Kotlin DSL and a dashboard Health page. See
  [Health checks]({{ '/docs/ftcutils/health/' | relative_url }}).
- **New `:power` module:** brownout detection and derating,
  current-budget priority shedding, a loop profiler, and a
  hardware scheduler, wired through `PowerSystem` with a Kotlin
  DSL and Power / Loop Scheduler dashboard pages. The defaults
  (warn 11.5 V, critical 10.5 V, 18 A) are starting points —
  tune them on your robot. See
  [Power and loop budget]({{ '/docs/ftcutils/power/' | relative_url }}).
- **Photon-style hardware caching** in `:power`: write
  coalescing (queue all loop, flush once, latest wins, cache
  tolerance, refresh caps that defer rather than drop,
  parallel-across-hubs flushing) and bulk-read snapshots, with
  `LynxBulkCache.install(...)` setting hubs to manual bulk
  caching. Acknowledgement-skipping Lynx writes were deliberately
  not borrowed — they need SDK internals and USB hub-to-hub
  cabling instead of RS485 — and servo parallelizing
  (`PARALLELIZE_SERVOS`) must be off with a REV Servo Hub or
  Servo Power Module. See
  [Hardware caching]({{ '/docs/ftcutils/hardware-caching/' | relative_url }}).
- **Shooter ballistics** in core: a projectile solver with
  moving-robot/target lead and typed infeasibility (it says why
  no shot exists instead of returning a bad number), plus
  `ShadowShooter`, which compares, logs, and passes your command
  through — and deliberately cannot drive hardware. Shadow-mode
  first. See [Shooter ballistics]({{ '/docs/ftcutils/ballistics/' | relative_url }}).
- **Variables persistence, provenance, and match lock:** named
  `Var`s persist through a swappable `VarStorage` (file on the
  robot, in-memory in sim — one-line swap), every change records
  who/when/old/new/source, and the match lock blocks all sets
  during a match. See
  [Tunable values]({{ '/docs/ftcutils/configuration/' | relative_url }}).

## v0.3.1 — 2026-12-21

- **Breaking — the shared core clock is `Clock.instance` now.**
  The core clock (`com.rmsftc.utils.Clock`) is read with
  `Clock.instance` in Kotlin and `Clock.getInstance()` in Java, and
  swapped with `Clock.instance = ...` (Kotlin) /
  `Clock.setInstance(...)` (Java) — for example to install a fake
  clock in tests. Read `Clock.instance` everywhere so the swap takes
  effect. `Clock.SYSTEM` is removed; `Clock.system()` makes a fresh
  system clock. The core `Clock` is now a Kotlin `fun interface`.
  See [Daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}).

## v0.3.0 — 2026-12-21

Motors and servos grow up: one interface for both, speed and
position control, typed units, and swerve. Several changes break
old code — see the **Breaking** items. Full detail is on
[Motors, servos, and drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}).

- **`Actuator` + `ServoEx`:** `MotorEx` and the new `ServoEx`
  implement one `Actuator` interface (`setPower` / `setVelocity` /
  `setPosition` / `update` / `stop`). `ServoEx` wraps a standard
  servo (position 0..1 or degrees, range) or a continuous servo
  (power; closed-loop position and velocity with a position
  sensor), with modes `ServoMode.STANDARD` / `CONTINUOUS` /
  `POSITION` / `VELOCITY` plus custom modes. Kotlin: `toServoEx()`.
  A standard servo's `stop()`/`stopNow()` hold its current
  position — they never snap to zero — and `setPower` /
  `setVelocity` on a standard servo throw.
- **Position control:** `MotorMode.POSITION` and a
  `PositionController` (PID + `kS` + gravity `kG`:
  `GravityMode.CONSTANT` for an elevator, `COSINE` —
  `kG * cos(angle)` — for an arm, set with `setGravityConstant` /
  `setGravityArm` on the controller). `setPosition(ticks)`,
  `setPositionRevolutions(...)`, `setPositionLimits(...)`,
  `atTarget(tolerance)` on motors and servos. `getPosition()` now
  returns `double` ticks (`getCurrentPosition()` stays `int`);
  `resetEncoder()` added. Targets are clamped to the limits, and
  `atTarget` measures against the clamped target.
- **Breaking — `VelocityConfig` is split and removed:**
  `MotorConfig` holds the motor facts (`ticksPerRev`,
  `maxVelocity`; shareable between motors) and `VelocityController`
  is the speed loop (PID + `kS`/`kV`/`kA`; one per motor, `copy()`
  for the same gains). `MotorEx` constructors take either or both;
  `getVelocityConfig()` / `setVelocityConfig(...)` become
  `getMotorConfig()` / `setMotorConfig(...)` plus
  `getVelocityController()`. Each actuator owns its typed
  controllers — configure `getPositionController()` /
  `getVelocityController()` directly; handing a claimed controller
  to a second actuator throws.
- **Breaking — no `f`, no gravity on velocity:**
  `PositionController.f` / `VelocityController.f` and their
  `pidf()` are removed (use `pid()`). Constant power is `kS`, or
  gravity `kG` on `PositionController` only — `VelocityController`
  has no `kG`. (Plain `Controller.pidf(...)` / `PidConfig.f` still
  exist.)
- **`Direction`:** `FORWARD` / `REVERSE` with `sign()` /
  `opposite()`, used by `setDirection(...)` on motors, servos, and
  mecanum wheels, replacing `setReversed(...)` (**breaking**).
- **Typed units:** `PositionUnit` / `VelocityUnit` values
  (`NumericalValue`) convert into each actuator's own units —
  `setPosition(PositionUnit.REVOLUTION.of(2.0))`,
  `setVelocity(VelocityUnit.RPM.of(150.0))`, typed limits and
  `atTarget`. Conversions that do not make sense throw (RPM into a
  sensorless continuous servo, degrees into a motor with unknown
  `ticksPerRev`, velocity/power on a standard servo).
- **Compound units:** `NumericalUnit.divide` / `multiply` and
  `NumericalValue.dividedBy` / `times` (Kotlin `/` and `*`) make
  `CompoundUnit` values — angle/time is a speed, speed × time is an
  angle. `AngleUnit.REVOLUTION` added. Typed shortcuts:
  `PositionUnit.per(TimeUnit)` gives a `VelocityUnit`;
  `VelocityUnit.times(TimeUnit)` gives a `PositionUnit`.
- **Pedro-style controllers:** `Controller.evaluate(error)`
  (error only; feedforward adds `kS * sign(error)`),
  `evaluateWithVelocity(target, error, velocity)` — second number
  is the error, not the measurement — and
  `Controller.pvs(kP, kV, kS)` returning a `VelocityController`.
  See [Controllers]({{ '/docs/ftcutils/controllers/' | relative_url }}).
- **Drive:** `MecanumDrive` holds `Actuator` wheels and gains wheel
  accessors, deadband + input shaping, velocity mode,
  heading-supplier field-centric driving, direction / zero-power /
  encoder-reset fan-out, encoder odometry (`getOdometryPose()`),
  and current draw. New `SwerveDrive` + `SwerveModule`:
  kinematics, field-centric, module optimization, X-lock
  (`lock()`), velocity mode, deadband/shaping.

## v0.2.1 — 2026-12-19

- **Fixed download:** `v0.2.0` never built on JitPack (the download
  service), so none of its parts could be downloaded. `v0.2.1` is the
  same library with the build fixed — use `v0.2.1`, not `v0.2.0`.

## v0.2.0 — 2026-12-18

- **Dashboard:** `UtilDashboard` serves a web page from the robot —
  OpMode control, telemetry, graphs, config tuning, logcat, log
  files, gamepad view and browser control, camera pages, and your
  own custom pages and page groups. See the Dashboard page.
- **Logging you can leave on:** every message has a type
  (`LogType`) and a level. Quiet by default — untagged messages plus
  all warnings and errors; opt types in when debugging. File logs,
  CSV values for graphing, faults on one telemetry line, crash
  capture, and a log download server (you choose the port).
  Logging moved to its own `:logger` module; core re-exports it, so
  existing installs change nothing.
- **Motors:** `SmartMotor` is now `MotorEx`, with a power cache that
  skips hardware writes when the power has not really changed.
  `SmartMotor` remains as a deprecated subclass for one release.
- **Telemetry rename (breaking):** the telemetry `Logger` family is
  now `TelemetryLogger` (`MultipleTelemetryLogger`,
  `StringTelemetryLogger`, and so on; the FTC one is
  `FtcTelemetryLogger`). The log system's `Logger` is unchanged.
- **Daemons (breaking):** `@FTCDaemon` scanning is removed.
  Register daemons explicitly with `Daemons.register(...)` and
  `Daemons.start()`; they run on one background thread. `Clock`
  (`Clock.getInstance()` / `Clock.instance`) keeps time for you —
  its dt is the daemon tick interval, not your loop time.
  `ClockManager` / `DaemonManager` / `@FTCDaemon` are deprecated
  shims for one release.
- **Test utils:** new `:test-utils` module with fake hardware and a
  fake clock for unit tests. `testImplementation` only.

## v0.1.4 — 2026-12-12

- The logger gained levels (DEBUG, INFO, WARN, ERROR) with a minimum-level filter, lazy messages that are only built when someone is listening, and a sink adapter for other libraries. One broken log sink no longer breaks the others. See [Logging]({{ '/docs/ftcutils/logging/' | relative_url }}).

## v0.1.3 — 2026-11-24

- Fixed field-centric driving going the wrong way. It now turns the correct direction.
- Fixed PID controllers. They now work out the difference between the target and the measurement themselves, as documented. Before, parts of the controller used the wrong number.
- Fixed the clock drifting by a tiny amount (about a billionth of a second).
- Wrote down that daemons run in no particular order. If order matters, sort them by name yourself.

If you upgrade to this version, remove any workaround you added for the old behavior — for example a negated heading, or passing a precomputed difference to a controller. Leaving a workaround in will now break things in the opposite direction.

## v0.1.2 — 2026-11-23

- Fixed daemon methods written in Java not registering. If a plain `public static void` daemon method was silently not running, this version fixes it.
- Moved version numbers into one file, and added the download location the library needs.

## v0.1.1 — 2026-11-22

- Moved `Clock` so code that runs without the robot can use it too. If you upgrade from `v0.1.0`, update your import to `com.rmsftc.utils.Clock`.

## v0.1.0 — 2026-11-22

- First release. Math helpers, filters, controllers, shared values, tunable values, menus, logging, storage, motors and mecanum drive, and daemons.

Next, go back to [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}) to add the current version to your project.
