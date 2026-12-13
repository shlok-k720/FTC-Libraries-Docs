---
layout: page
library: ftcutils
topic: daemons
permalink: /docs/ftcutils/daemons/
title: Daemons and timing
description: Run code every loop, and measure how long your loop takes.
---

A daemon is a piece of code that runs once per loop. You mark a method, and it becomes a daemon. This is useful for jobs that must happen every loop, like updating a clock.

## Step 1: Mark a method

{% capture java_code %}
import com.rmsftc.utils.ftc.daemons.FTCDaemon;

public class MyTasks {
    @FTCDaemon
    public static void updateShooter() {
        // this runs once per loop
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.daemons.FTCDaemon

class MyTasks {
    companion object {
        @JvmStatic
        @FTCDaemon
        fun updateShooter() {
            // this runs once per loop
        }
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The method must be `static`, take no arguments, and return `void`. If it is not, it will not register and you will get an error.

## Step 2: Run the daemons each loop

This part is important: marking a method does not run it. Nothing runs your daemons for you. You must run them yourself, once per loop:

{% capture java_code %}
import com.rmsftc.utils.ftc.DaemonManager;

// once per loop:
DaemonManager.unmodifiable().forEach(d -> d.daemon.execute());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.DaemonManager

// once per loop:
DaemonManager.unmodifiable().forEach { d -> d.daemon.execute() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If you skip this step, your daemons never run, and nothing will tell you. This is the most common reason a daemon "does nothing."

The daemons run in no particular order. If one must run before another, sort them by name yourself before running them.

## Measure how long your loop takes

Many helpers need to know how long your loop took. This is often called `dt`, short for "change in time." FTCUtils has a built-in daemon that measures it for you, called `ClockManager`.

Once your daemons are running each loop (Step 2 above), read the loop time like this:

{% capture java_code %}
import com.rmsftc.utils.ftc.daemons.ClockManager;

double dtSeconds = ClockManager.getDtSeconds();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.daemons.ClockManager

val dtSeconds = ClockManager.getDtSeconds()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This is the time since the last loop, in seconds. Pass it to the helpers that ask for it, like motor `update(dtSeconds)`.

If `getDtSeconds()` always gives you 0, your daemons are not running. Go back to Step 2.

The very first loop of the first OpMode gives 0, which is normal — there is no previous loop to measure from yet. But `ClockManager` remembers the time of the last loop between OpModes. So on the first loop of the *second* OpMode, `dt` is not 0: it is the whole gap since the last OpMode stopped, which can be many seconds. Code that multiplies by `dt` would jump. To avoid that, call `ClockManager.reset()` when your OpMode starts, before the first loop. Then the first loop gives 0 again, like the first OpMode did.

## Measure time yourself

If you do not want daemons, you can measure loop time with a clock helper instead:

{% capture java_code %}
import com.rmsftc.utils.Clock;

Clock.Helper helper = new Clock.Helper(Clock.SYSTEM);

// once per loop:
helper.update();
double dtSeconds = helper.dtSeconds();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.Clock

val helper = Clock.Helper(Clock.SYSTEM)

// once per loop:
helper.update()
val dtSeconds = helper.dtSeconds()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Make the helper once, where you set up your OpMode. Then call `update()` once per loop and read `dtSeconds()`. The first loop gives 0.

`Clock.SYSTEM` is the robot's clock. `Clock.SYSTEM.nowSeconds()` gives you the current time in seconds, which is handy for measuring how long something took: read it before, read it after, subtract.

Next, learn how to [save settings between runs]({{ '/docs/ftcutils/storage/' | relative_url }}).
