---
layout: page
library: ftc-auto-park
topic: logging
permalink: /docs/ftc-auto-park/logging/
title: Logging
description: See why a route came back empty.
---

When FtcAutoPark cannot find a route, you want to know why. The
library can log its reasons — but it has no logging dependency of
its own, so nothing is logged until you give it somewhere to send
messages. That somewhere is called a **sink**, and you set it with
one line.

The smallest example sends messages to FTCUtils' logger, keeping
each message's level (how important it is):

{% capture java_code %}
import com.rmsftc.autopark.logging.Log;
import com.rmsftc.utils.logger.LogLevel;
import com.rmsftc.utils.logger.Logger;

// Prefer this form: a warning stays a warning, so it still
// gets past FTCUtils' type filter and reaches your telemetry.
Log.setSink((level, caption, message) ->
        Logger.log(LogLevel.valueOf(level.name()), caption, message));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.logging.Log
import com.rmsftc.utils.logger.LogLevel
import com.rmsftc.utils.logger.Logger

// Prefer this form: a warning stays a warning, so it still
// gets past FTCUtils' type filter and reaches your telemetry.
Log.setSink { level, caption, message ->
    Logger.log(LogLevel.valueOf(level.name), caption, message) }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

There is a shorter form, `Log.setSink(Logger::log)` in Java, but it
drops the level — a "no route" warning arrives with no severity
attached, and may be filtered out. Use the long form above.

## What gets logged

- A **warning** whenever a planner gives up or drops something: no
  route (with the reason), an unreachable target, or an error about
  to be thrown.
- A one-line **debug** summary of each successful plan (how many
  waypoints, how much was searched).

Nothing logs per search step, so it is safe to leave the sink
attached during a match. Silence the debug summaries with
`Log.setMinLevel(...)`, or with the receiving logger's minimum
level.

## Clean up when the OpMode stops

The sink is static: it outlives the OpMode that set it. If it
captures one OpMode's telemetry, it keeps writing there in the next
OpMode. Remove it when your OpMode stops:

{% capture java_code %}
Log.clearSink();
{% endcapture %}
{% capture kotlin_code %}
Log.clearSink()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A sink that throws never breaks planning — its error is swallowed.

Next, if something goes wrong, check [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}).
