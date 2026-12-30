---
layout: page
library: ftc-auto-park
topic: logging
permalink: /docs/ftc-auto-park/logging/
title: Logging
description: See why a route came back empty.
---

When FtcAutoPark cannot find a route, you want to know why. Since
version `v0.3.0`, the library logs its reasons directly through
FTCUtils' `Logger` — the same logger the other libraries use —
under one typed label (a name tag on each message):
`AutoParkLogType.AUTOPARK`. There is no sink to wire up and no
wrapper class; the old `Log.setSink(...)` form is gone.

The smallest example needs no code at all: **warnings and errors
show with zero setup**, in whatever FTCUtils log sink you already
have attached (telemetry, logcat, or a file — see the FTCUtils
[Logging]({{ '/docs/ftcutils/logging/' | relative_url }}) page).
Warnings pass even if the type is disabled, so a "no route" warning
is hard to miss. (A minimum level set above WARN can still drop
them.)

## See the debug summaries too

Successful plans log a one-line **debug** summary (how many
waypoints, how much was searched). Debug messages are quiet by
default. Turn them on by enabling the type:

{% capture java_code %}
import com.rmsftc.autopark.logging.AutoParkLogType;
import com.rmsftc.utils.logger.Logger;

Logger.enableType(AutoParkLogType.AUTOPARK); // DEBUG plan summaries too
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.logging.AutoParkLogType
import com.rmsftc.utils.logger.Logger

Logger.enableType(AutoParkLogType.AUTOPARK) // DEBUG plan summaries too
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The type is called `AutoParkLogType`, not `LogType`, so it never
clashes with the FTCUtils `LogType` interface it implements — both
import by their short names.

## What gets logged

- A **warning** whenever a planner gives up or drops something: no
  route (with the reason), an unreachable target, or an error about
  to be thrown.
- A one-line **debug** summary of each successful plan.

Nothing logs per search step, so it is safe to leave enabled during
a match.

## Turn it down or off

{% capture java_code %}
import com.rmsftc.autopark.logging.AutoParkLogType;
import com.rmsftc.utils.logger.LogLevel;
import com.rmsftc.utils.logger.Logger;

// Quiet again (warnings still pass):
Logger.disableType(AutoParkLogType.AUTOPARK);

// Or keep warnings, drop debug summaries:
Logger.setMinimumLevel(AutoParkLogType.AUTOPARK, LogLevel.WARN);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.logging.AutoParkLogType
import com.rmsftc.utils.logger.LogLevel
import com.rmsftc.utils.logger.Logger

// Quiet again (warnings still pass):
Logger.disableType(AutoParkLogType.AUTOPARK)

// Or keep warnings, drop debug summaries:
Logger.setMinimumLevel(AutoParkLogType.AUTOPARK, LogLevel.WARN)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## The label itself: `AutoParkLogType`

`AutoParkLogType` is an **enum**: a type with a fixed set of values. It has exactly one value, `AUTOPARK`, covering park, follow, intake, and leave planner events. Its `label()` method returns its name, `"AUTOPARK"`, which is what log sinks print. `AutoParkLogType.values()` lists all values (just the one) and `AutoParkLogType.valueOf("AUTOPARK")` looks one up by name. You will normally only ever write `AutoParkLogType.AUTOPARK`.

You can also write your own log lines under the same label, so your messages sit next to the planner's:

{% capture java_code %}
Logger.warn(AutoParkLogType.AUTOPARK, "MyAuto", "parking spot moved, replanning");
{% endcapture %}
{% capture kotlin_code %}
Logger.warn(AutoParkLogType.AUTOPARK, "MyAuto", "parking spot moved, replanning")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The middle argument is a **caption**: a short title for the message. The last argument is the message itself. `Logger.debug`, `Logger.info`, and `Logger.error` work the same way. Remember the rules above still apply: your debug and info lines under this label stay quiet until the type is enabled, while warnings and errors show anyway. For everything else about `Logger` — sinks, levels, files — see the FTCUtils [Logging]({{ '/docs/ftcutils/logging/' | relative_url }}) page.

There is nothing to clean up when the OpMode stops — no sink was
attached, so nothing keeps writing to a dead OpMode's telemetry.

Next, if something goes wrong, check [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}).
