---
layout: page
library: ftcutils
topic: clocks
permalink: /docs/ftcutils/clocks/
title: Clocks and elapsed time
description: Use a monotonic clock for elapsed time and inject a clock in tests.
---

`Clock` (`com.rmsftc.utils.Clock`) is a functional interface: any supplier of time, as a unit-tagged `NumericalValue<TimeUnit>` (see [Units]({{ '/docs/ftcutils/units/' | relative_url }})). Taking a `Clock` instead of a raw time supplier lets callers inject a fake clock in tests and a real one on the robot.

## `Clock.SYSTEM` and reading time

```java
import com.rmsftc.utils.Clock;

Clock clock = Clock.SYSTEM;
long nanos = clock.nowNanos();
double seconds = clock.nowSeconds();
```

| Method | Behavior |
| --- | --- |
| `Clock.SYSTEM` | The default clock; reads `System.nanoTime()` in nanoseconds. |
| `now()` / `get()` | The current time as a `NumericalValue<TimeUnit>`, in whatever unit this clock reports. |
| `nowNanos()` | The current time in nanoseconds (`long`). |
| `nowSeconds()` | The current time in seconds (`double`). |
| `asLongSupplier()` | This clock as a plain `Supplier<Long>` of nanoseconds. |

`Clock.SYSTEM` uses `System.nanoTime()`. Its readings are useful for measuring intervals, not for displaying wall-clock dates — `nanoTime()` is monotonic but has no defined epoch, so it cannot be formatted as a date. Use `nowNanos()` when an API accepts raw nanoseconds and convert explicitly at interfaces expecting seconds or milliseconds.

Use a controllable `Clock` in tests instead of delaying the test thread: a lambda `() -> new NumericalValue<>(fakeNanos, TimeUnit.NANOSECOND)` is a valid `Clock`, and code under test reads deterministic times from it.

## `Clock.Helper` — per-loop `dt` on the JVM

`Clock.Helper` tracks the time between `update()` calls: call it once per loop and read `dt()` (or the seconds/nanos shortcuts). The first update reports a `dt` of zero.

```java
Clock.Helper helper = new Clock.Helper(Clock.SYSTEM);
// once per loop:
helper.update();
double dtSeconds = helper.dtSeconds();
```

| Method | Behavior |
| --- | --- |
| `new Clock.Helper(clock)` | Helper around any clock. |
| `update()` | Snapshots the clock; `dt` is `now - last` (zero on the first call). |
| `dt()` | Time since the previous `update()`, as a `NumericalValue<TimeUnit>`. |
| `dtSeconds()` / `dtNanos()` | The same interval in seconds (`double`) / nanoseconds (`long`). |

**Known duplication:** `Clock.Helper` still exists in `v0.1.3` and still duplicates `ClockManager`'s per-loop `dt` tracking. Removing it was decided as a note only, not done. If you are choosing between the two, prefer `ClockManager` on the robot (see [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }})) and treat `Clock.Helper` as the pure-JVM equivalent for tests and desktop code.

## `ClockManager` — loop timing on the robot

On the FTC side, `ClockManager` exposes loop timing; see [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }}) before relying on it. In short: it is a daemon whose `@FTCDaemon` method snapshots a static `Clock` (defaults to `Clock.SYSTEM`, swappable with `setClock(Clock)` — for example a fake clock in tests) and computes `dt` since the previous loop. `getTime()` / `getDt()` return the latest snapshot and interval as `NumericalValue<TimeUnit>`; `getTimeSeconds()` / `getDtSeconds()` return them as `double` seconds. `reset()` forgets the previous snapshot, so the next daemon run reports `dt = 0`. Until the daemon has run, `getDtSeconds()` returns `0` — verify the daemon is actually running before using it as a loop `dt` in a controller or a `Limiter`.
