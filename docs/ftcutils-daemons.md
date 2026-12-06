---
layout: page
library: ftcutils
topic: daemons
permalink: /docs/ftcutils/daemons/
title: Daemons
description: Register loop tasks and understand ClockManager timing.
---

A daemon is a loop task: a method the robot calls once per loop, discovered by annotation rather than wired by hand. `DaemonManager` discovers methods annotated with `@FTCDaemon` through Sloth (frozenmilk's Sinister scanner). Discovery order is unspecified; do not rely on one daemon being found before another.

## Writing a daemon

```java
import com.rmsftc.utils.ftc.daemons.FTCDaemon;

public class MyTasks {
    @FTCDaemon
    public static void updateShooter() {
        // runs once per loop, once registered and invoked (see below)
    }

    @FTCDaemon(name = "telemetry-push")
    static void pushTelemetry() {
        // ...
    }
}
```

`@FTCDaemon` (`com.rmsftc.utils.ftc.daemons.FTCDaemon`) is a runtime method annotation with one optional element: `name()`, defaulting to `""` (the method name is used when no name is given). A daemon method must be **static, take no arguments, and return `void`** — the scanner throws `IllegalArgumentException` if it is not static, has parameters, or returns anything other than `void` / `Void`. `v0.1.2` fixed the scanner rejecting Java methods declared with primitive `void` (it had compared the return type against boxed `Void.class`). The method does not have to be `public`: the scanner calls `setAccessible(true)`, so a package-private or private static method registers too.

`Daemon` (`com.rmsftc.utils.ftc.daemons.Daemon`) is the functional interface a registered daemon is invoked through: one method, `execute()`. `DaemonManager.RegisteredDaemon` holds the daemon's `name`, a generated 6-character nano-ID `id` (jnanoid), and the `daemon` that invokes the method reflectively (wrapping failures in a `RuntimeException`).

## Registration — what `DaemonManager` does and does not do

`DaemonManager` (`com.rmsftc.utils.ftc.DaemonManager`) is the registry of `@FTCDaemon` methods found by the Sloth scanner. Its `DaemonFinder` is a Sinister `Scanner` (narrow search) whose `scan(ClassLoader, Class)` picks out the annotated methods of each scanned class, validates them, and appends a `RegisteredDaemon` to the registry.

| Member | Behavior |
| --- | --- |
| `DaemonManager.unmodifiable()` | All registered daemons, in scan order (Sloth scan order × `Class.getDeclaredMethods()` order). The order is **unspecified and can change between runs — there is no priority API**. Consumers that need a deterministic order must sort by name themselves. |
| `DaemonManager.getDaemon(String id)` | The registered daemon with that nano-ID, or `null`. |
| `DaemonManager.DaemonFinder.INSTANCE` | The scanner instance to hand to Sinister. |

Three things the registry does **not** do:

- **It does not run your daemons.** Nothing in the library calls `RegisteredDaemon.daemon.execute()`. The consumer must iterate `DaemonManager.unmodifiable()` once per loop and call `execute()` on each daemon it wants to run. (This is the gap the upstream README leaves open: it says `DaemonManager` registers `@FTCDaemon` methods via a Sinister scan and that `ClockManager` is "the classic daemon usage", but it does not show how a consumer app triggers the scan or runs the registered daemons in its own OpMode. Verify `ClockManager.getDtSeconds()` returns a nonzero `dt` in your OpMode before relying on it.)
- **Registration is not deduplicated.** Scanning a class twice registers its daemons twice, and they will then run twice per loop if you iterate the registry.
- **There is no priority or ordering API.** If one daemon must run before another, sort the list yourself (for example, by name) before executing it.

## `ClockManager` — the built-in daemon

`ClockManager` (`com.rmsftc.utils.ftc.daemons.ClockManager`) is an example daemon that snapshots time and exposes elapsed seconds. It holds one static `Clock` for the whole robot (defaults to `Clock.SYSTEM`, swappable with `setClock(Clock)` — for example a fake clock in tests; `setClock` also calls `reset()`), and its `@FTCDaemon` method `daemon()` snapshots the clock and updates `dt` since the previous loop. The first run after a reset reports a `dt` of zero.

| Method | Behavior |
| --- | --- |
| `ClockManager.daemon()` | The `@FTCDaemon` method: snapshots the clock, updates `dt`. Runs only when the consumer executes the registered daemons (see above). |
| `getTime()` / `getDt()` | The time snapshot / interval from the most recent `daemon()` run, as `NumericalValue<TimeUnit>`. |
| `getTimeSeconds()` / `getDtSeconds()` | The same values as `double` seconds. |
| `getClock()` / `setClock(Clock)` | The current time source / swaps it (and resets). |
| `reset()` | Forgets the previous snapshot; the next daemon run reports `dt = 0`. |

If `ClockManager` is not discovered, verify the Sloth dependency and registration before trusting its timing in a control loop — and check the simpler cause first: `getDtSeconds()` returns `0` until `daemon()` has actually run at least twice, so a `dt` stuck at zero usually means the registered daemons are not being executed each loop, not that discovery failed. See [Clocks and elapsed time]({{ '/docs/ftcutils/clocks/' | relative_url }}) for the pure-JVM equivalent, `Clock.Helper`.
