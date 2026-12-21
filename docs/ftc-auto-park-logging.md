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

There is nothing to clean up when the OpMode stops — no sink was
attached, so nothing keeps writing to a dead OpMode's telemetry.

Next, if something goes wrong, check [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}).
