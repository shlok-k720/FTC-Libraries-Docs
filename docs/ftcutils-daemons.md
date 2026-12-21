---
layout: page
library: ftcutils
topic: daemons
permalink: /docs/ftcutils/daemons/
title: Daemons and timing
description: Run small bookkeeping code in the background, and measure time.
---

A **daemon** is a small piece of code that runs over and over in the
background, on its own thread (a separate line of execution), while
your OpMode loop does its own work.

Daemons are for **bookkeeping only**: watching values, counting,
recording when something changed. Never run hardware or whole robot
systems from a daemon — motors and sensors belong in your loop,
where you control the timing.

## Register and start

The smallest example counts ticks in the background:

{% capture java_code %}
import com.rmsftc.utils.ftc.daemons.Daemons;

// In init:
Daemons.register("change-watcher", ctx -> {
    if (ctx.getTickIndex() % 200 == 0) {
        lastChangeTick = ctx.getTickIndex();
    }
});
Daemons.start(); // ticks every 5 ms; Clock ticks first

// In stop:
Daemons.stop();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.daemons.Daemons
import com.rmsftc.utils.ftc.daemons.registerDaemon

// In init:
registerDaemon("counter") { ticks++ }
Daemons.start() // ticks every 5 ms; Clock ticks first

// In stop:
Daemons.stop()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

How it works:

- One background thread runs every registered daemon, every 5 ms.
  If a tick is missed, it is skipped, not made up.
- Registering the same daemon twice does not run it twice.
- Daemons run in priority order.
- A daemon that throws an error 5 times in a row is disabled, so one
  broken daemon cannot take the rest down.
- Daemons are force-stopped when the OpMode stops and when the app
  is destroyed, even if you forget `Daemons.stop()`.

`Daemons.startSession()` gives you a session object you can close
(with try-with-resources in Java, or `use` in Kotlin) to stop
exactly what that session started.

Shared values between a daemon and your loop must be safe to share:
mark them `volatile` in Java or `@Volatile` in Kotlin, like the
counter above.

## Clock: the time, kept for you

`Clock` is a built-in daemon that keeps the current time and the
tick interval up to date, so your loop can just read them:

{% capture java_code %}
import com.rmsftc.utils.ftc.daemons.Clock;

double now = Clock.getInstance().nowSeconds();
double daemonDt = Clock.getInstance().dtSeconds();
boolean stale = Clock.getInstance().isStale();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.daemons.Clock

val now = Clock.instance.nowSeconds()
val daemonDt = Clock.instance.dtSeconds()
val stale = Clock.instance.isStale()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One warning, in big letters: **`Clock` dt is the daemon tick
interval (about 0.005 seconds), not your loop time.** Do not pass it
to `MotorEx.update(...)` or a PID controller as if it were loop dt —
measure your own loop time for that. `isStale()` tells you the
daemons have stopped or never started, so the time you are reading
is old.

Tests can swap in their own clock with `Clock.setInstance(...)`
in Java, or `Clock.instance = ...` in Kotlin — see
[Test utils]({{ '/docs/ftcutils/test-utils/' | relative_url }}).

Do not confuse this daemon `Clock`
(`com.rmsftc.utils.ftc.daemons.Clock`) with the core clock,
`com.rmsftc.utils.Clock`: a plain time source other code can take
instead of a raw supplier. The core clock has the same shared-instance
spellings — `Clock.instance` / `Clock.getInstance()` to read it,
`Clock.instance = ...` / `Clock.setInstance(...)` to swap it (install
before building anything that captures it). Since `v0.3.1`,
`Clock.SYSTEM` no longer exists: read `Clock.instance` everywhere so
a swapped-in fake clock takes effect, and call `Clock.system()` when
you want a fresh system clock.

## Coming from @FTCDaemon

Older FTCUtils found daemons by scanning for an `@FTCDaemon`
annotation. That scanning is removed: the annotation now only warns,
and nothing runs until you register it yourself with
`Daemons.register(...)` and call `Daemons.start()`. `ClockManager`,
`DaemonManager`, and `@FTCDaemon` remain as deprecated (old, will be
removed) shims for one release. Calling `execute()` by hand in your
loop is now a guarded no-op — the background thread owns the ticks.

Next, learn how to [save settings between runs]({{ '/docs/ftcutils/storage/' | relative_url }}).
