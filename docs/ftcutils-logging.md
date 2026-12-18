---
layout: page
library: ftcutils
topic: logging
permalink: /docs/ftcutils/logging/
title: Logging
description: Print messages so you can see what the robot did.
---

Logging means writing down messages while the robot runs, so you can read them later and work out what happened. For example: "shooter target 20.0, measured 19.8."

There are two kinds of logging here. Use the first one unless you have a reason not to.

## Log events from anywhere

Any part of your code can log a message with a short label:

{% capture java_code %}
import com.rmsftc.utils.logger.Logger;

Logger.log("shooter", "target 20.0, measured 19.8");
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.Logger

Logger.log("shooter", "target 20.0, measured 19.8")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first part is the label. The second part is the message.

On its own, this does nothing. You also need to attach somewhere for the messages to go. Do this once, where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.logger.Logger;

Logger.attachLogger((caption, data, timestampMs) ->
        System.out.println(timestampMs + " [" + caption + "] " + data));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.Logger

Logger.attachLogger { caption, data, timestampMs ->
        println("" + timestampMs + " [" + caption + "] " + data) }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now every `Logger.log(...)` call prints a line with the time, the label, and the message.

Because logging does nothing until you attach somewhere for it to go, it is safe to leave log calls in your code all the time. They cost nothing when nothing is attached.

To stop logging, detach everything:

{% capture java_code %}
Logger.reset();
{% endcapture %}
{% capture kotlin_code %}
Logger.reset()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Show messages on telemetry

Telemetry is the text shown on the driver station. `TelemetryLogger` sends log messages there. In the example, `telemetry` is the telemetry object your OpMode already has:

{% capture java_code %}
import com.rmsftc.utils.ftc.telemetry.TelemetryLogger;
import com.rmsftc.utils.telemetry.Logger;

Logger logger = new TelemetryLogger(telemetry);
logger.log("Ready");
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.telemetry.TelemetryLogger
import com.rmsftc.utils.telemetry.Logger

val logger: Logger = TelemetryLogger(telemetry)
logger.log("Ready")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

You still need to call `telemetry.update()` once per loop, the same as always. `TelemetryLogger` only adds the lines.

Watch out: there are two classes both called `Logger`. The one above, `com.rmsftc.utils.telemetry.Logger`, is for telemetry text. The first one on this page, `com.rmsftc.utils.logger.Logger`, is for log events. If you use both in one file, write out the full name for one of them so Android Studio knows which you mean.

## Levels: only see the important messages

Every message has a level: DEBUG, INFO, WARN, or ERROR. Plain `Logger.log(...)` is INFO. The others have their own methods:

{% capture java_code %}
import com.rmsftc.utils.logger.LogLevel;
import com.rmsftc.utils.logger.Logger;

Logger.debug("shooter", "loop tick");
Logger.warn("shooter", "speed dropping");
Logger.error("shooter", "motor not responding");
Logger.setMinimumLevel(LogLevel.WARN);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.LogLevel
import com.rmsftc.utils.logger.Logger

Logger.debug("shooter", "loop tick")
Logger.warn("shooter", "speed dropping")
Logger.error("shooter", "motor not responding")
Logger.setMinimumLevel(LogLevel.WARN)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

After `setMinimumLevel(LogLevel.WARN)`, DEBUG and INFO messages are dropped. Use DEBUG freely while testing, then turn it off for matches.

If building a message is expensive, pass it as code instead of text. It only runs when someone will actually receive it:

{% capture java_code %}
Logger.log(LogLevel.DEBUG, "shooter", () -> "state: " + shooter.dumpState());
{% endcapture %}
{% capture kotlin_code %}
Logger.log(LogLevel.DEBUG, "shooter") { "state: " + shooter.dumpState() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Next, learn how to [ask the driver questions before autonomous]({{ '/docs/ftcutils/selection-menus/' | relative_url }}).
