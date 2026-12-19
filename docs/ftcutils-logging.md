---
layout: page
library: ftcutils
topic: logging
permalink: /docs/ftcutils/logging/
title: Logging
description: Print messages so you can see what the robot did, without drowning in noise.
---

Logging means writing down messages while the robot runs, so you can
read them later and work out what happened. For example: "shooter
target 20.0, measured 19.8."

The smallest useful example is one line:

{% capture java_code %}
import com.rmsftc.utils.logger.Logger;

Logger.log("shooter", "target 20.0, measured 19.8");
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.Logger

Logger.log("shooter", "target 20.0, measured 19.8")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first part is the label (which part of the robot is talking). The
second part is the message.

On its own, this does nothing. You also need to attach somewhere for
the messages to go. That somewhere is called a **sink**. Do this once,
where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.ftc.telemetry.LogSinks;
import com.rmsftc.utils.logger.Logger;

// Send log messages to telemetry (the driver station text).
Logger.attachLogger(LogSinks.telemetry(telemetry));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.telemetry.LogSinks
import com.rmsftc.utils.logger.Logger

// Send log messages to telemetry (the driver station text).
Logger.attachLogger(LogSinks.telemetry(telemetry))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now every `Logger.log(...)` call shows up on telemetry. Because
logging does nothing until you attach a sink, it is safe to leave log
calls in your code all the time.

To stop logging, detach everything:

{% capture java_code %}
Logger.reset();
{% endcapture %}
{% capture kotlin_code %}
Logger.reset()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Types: keep telemetry quiet

A **type** says which part of the robot a message came from. Messages
with no type are `UTILITY`, and those always show. Messages from
libraries have their own types, and by default they stay off your
telemetry — so your screen does not fill up with library chatter.

One exception: **warnings and errors always show**, whatever their
type. A warning you never see is useless.

When you are debugging one part of the robot, turn just that type on:

{% capture java_code %}
import com.rmsftc.utils.logger.Logger;

// Turn one type on (here: a type your own code defines, see below).
Logger.enableType(MyType.SHOOTER);
// Turn it back off.
Logger.disableType(MyType.SHOOTER);
// Or say exactly which types are on:
Logger.setEnabledTypes(MyType.SHOOTER, MyType.INTAKE);
// Or say which types are off, and everything else is on:
Logger.setDisabledTypes(MyType.INTAKE);
// Or turn everything on (debugging only — it is a lot):
Logger.enableAllTypes();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.Logger

// Turn one type on (here: a type your own code defines, see below).
Logger.enableType(MyType.SHOOTER)
// Turn it back off.
Logger.disableType(MyType.SHOOTER)
// Or say exactly which types are on:
Logger.setEnabledTypes(MyType.SHOOTER, MyType.INTAKE)
// Or say which types are off, and everything else is on:
Logger.setDisabledTypes(MyType.INTAKE)
// Or turn everything on (debugging only — it is a lot):
Logger.enableAllTypes()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

BehaviorArchitectures has its own types (`BAType.CMD1`, `BAType.TREES`,
and so on). See [Logging in BehaviorArchitectures]({{ '/docs/behavior-architectures/logging/' | relative_url }}).

### Make your own type

A type is an enum (a fixed list of names) that implements `LogType`:

{% capture java_code %}
import com.rmsftc.utils.logger.LogType;
import com.rmsftc.utils.logger.Logger;

public enum MyType implements LogType {
    SHOOTER, INTAKE;

    @Override
    public String label() {
        return name();
    }
}

// Then log with it:
Logger.debug(MyType.SHOOTER, "shooter", "speed 19.8");
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.LogType
import com.rmsftc.utils.logger.Logger

enum class MyType : LogType {
    SHOOTER, INTAKE;

    override fun label(): String = name
}

// Then log with it:
Logger.debug(MyType.SHOOTER, "shooter", "speed 19.8")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Typed debug and info messages only show while their type is on.
Warnings and errors with a type still always show.

## Levels: only see the important messages

Every message also has a **level**: how important it is. From least
to most important: DEBUG, INFO, WARN, ERROR. Plain `Logger.log(...)`
is INFO. The others have their own methods:

{% capture java_code %}
import com.rmsftc.utils.logger.LogLevel;
import com.rmsftc.utils.logger.Logger;

Logger.debug("shooter", "loop tick");
Logger.warn("shooter", "speed dropping");
Logger.error("shooter", "motor not responding");

// Drop everything below WARN:
Logger.setMinimumLevel(LogLevel.WARN);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.LogLevel
import com.rmsftc.utils.logger.Logger

Logger.debug("shooter", "loop tick")
Logger.warn("shooter", "speed dropping")
Logger.error("shooter", "motor not responding")

// Drop everything below WARN:
Logger.setMinimumLevel(LogLevel.WARN)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

You can also set a minimum level for one type only, so one noisy part
stays quiet while the rest talks:

{% capture java_code %}
Logger.setMinimumLevel(MyType.SHOOTER, LogLevel.WARN);
{% endcapture %}
{% capture kotlin_code %}
Logger.setMinimumLevel(MyType.SHOOTER, LogLevel.WARN)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If building a message is expensive, pass it as code instead of text.
It only runs when someone will actually receive it:

{% capture java_code %}
Logger.log(LogLevel.DEBUG, "shooter", () -> "state: " + shooter.dumpState());
{% endcapture %}
{% capture kotlin_code %}
Logger.log(LogLevel.DEBUG, "shooter") { "state: " + shooter.dumpState() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Logging inside a loop without flooding

Two helpers keep loop logging readable:

- `logEvery` / `infoEvery` — log at most once per time interval, per
  key. The key is just a name you pick for that call site.
- Identical messages repeated over and over collapse into one line
  that says how many times it repeated.

{% capture java_code %}
// At most one of these per second, even in a fast loop:
Logger.infoEvery("battery", 1000, "Battery", voltage + " V");
{% endcapture %}
{% capture kotlin_code %}
// At most one of these per second, even in a fast loop:
Logger.infoEvery("battery", 1000, "Battery", "$voltage V")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Where messages can go (sinks)

You can attach several sinks at once. If one sink breaks, the others
keep working. Ready-made sinks live in `LogSinks`:

- **Telemetry** — `LogSinks.telemetry(telemetry)`, shown above.
- **Logcat** — `LogSinks.logcat()`, the Android system log. This is
  what the dashboard's Logcat panel shows.
- **File** — `LogSinks.file()`, a file on the Control Hub you can
  read after the match. Close it when your OpMode stops.

{% capture java_code %}
import com.rmsftc.utils.ftc.telemetry.LogSinks;
import com.rmsftc.utils.logger.FileLogSystem;
import com.rmsftc.utils.logger.Logger;

Logger.attachLogger(LogSinks.logcat());
FileLogSystem fileLog = LogSinks.file(); // may throw IOException
Logger.attachLogger(fileLog);
// ... when the OpMode stops:
Logger.removeLogger(fileLog);
fileLog.close();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.telemetry.LogSinks
import com.rmsftc.utils.logger.FileLogSystem
import com.rmsftc.utils.logger.Logger

Logger.attachLogger(LogSinks.logcat())
val fileLog: FileLogSystem = LogSinks.file() // may throw IOException
Logger.attachLogger(fileLog)
// ... when the OpMode stops:
Logger.removeLogger(fileLog)
fileLog.close()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

File logs are written in the background, so they never slow your
loop down. Each OpMode run gets its own session file with a header
(time, OpMode name, versions, battery), and old files are rotated
away so the hub does not fill up.

You can also write your own sink. The simplest sink is just code that
receives the label, the message, and the time:

{% capture java_code %}
Logger.attachLogger((caption, data, timestampMs) ->
        System.out.println(timestampMs + " [" + caption + "] " + data));
{% endcapture %}
{% capture kotlin_code %}
Logger.attachLogger { caption, data, timestampMs ->
        println("" + timestampMs + " [" + caption + "] " + data) }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Numbers to a spreadsheet (CSV values)

Text lines are for reading. For numbers you want to graph after a
match — shooter speed, battery voltage, loop time — record values
instead. They go to a CSV file (a simple spreadsheet file) with one
row per sample: time, name, value.

{% capture java_code %}
Logger.logValue("shooter/rpm", 3200);
{% endcapture %}
{% capture kotlin_code %}
Logger.logValue("shooter/rpm", 3200.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Attach a value file once during setup, then record values in your
loop. `logValueEvery` caps a fast loop to one sample per interval,
and `logValues` records several numbers at once. Values never go to
telemetry — only to value sinks like the CSV file.

## Faults: named problems, one line

A **fault** is a named problem that is either happening now (active)
or over (cleared), with a count of how many times it has happened.
Raise it when the problem starts, clear it when it ends. Raising it
again while it is already active only adds to the count, so checking
code can raise it every loop without flooding the log.

{% capture java_code %}
Logger.faults().raise("shooter-jam", "ball stuck at ramp");
Logger.faults().raise("shooter-jam"); // count is now 2, still one warning
Logger.faults().clear("shooter-jam"); // cleared; the count stays

// One telemetry line naming every active fault and its count:
telemetry.addData("Faults", Logger.faults().summary());
{% endcapture %}
{% capture kotlin_code %}
Logger.faults().raise("shooter-jam", "ball stuck at ramp")
Logger.faults().raise("shooter-jam") // count is now 2, still one warning
Logger.faults().clear("shooter-jam") // cleared; the count stays

// One telemetry line naming every active fault and its count:
telemetry.addData("Faults", Logger.faults().summary())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## When something crashes

Two safety nets run on their own once logging is set up:

- A **ring buffer** keeps the last few hundred log lines in memory
  (including debug lines that were filtered off telemetry). If an
  error happens, those lines are dumped to a file, so you can see
  what led up to it.
- **Crash capture** records the stack trace (the list of code that
  was running when it crashed) with context, then hands over to the
  normal FTC crash handler.

## Download log files in a browser

`LogDownloadServer` serves your log files to a browser on the same
network, so you can grab them without a cable. It is off by default,
and you must choose the port yourself — there is no default port:

{% capture java_code %}
import com.rmsftc.utils.logger.LogDownloadServer;

import java.io.File;

LogDownloadServer server = new LogDownloadServer(
        new File("/sdcard/FIRST/logs"), 8765);
server.start(); // may throw IOException
// ... later:
server.stop();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.logger.LogDownloadServer
import java.io.File

val server = LogDownloadServer(File("/sdcard/FIRST/logs"), 8765)
server.start() // may throw IOException
// ... later:
server.stop()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The [dashboard]({{ '/docs/ftcutils/dashboard/' | relative_url }}) has
a Log Files page that does this for you, with viewing and searching
built in. Use that if you already run the dashboard.

## Only want logging?

Logging now lives in its own module, `:logger`. If you install the
normal `:ftc` line from [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}),
you already have it — nothing changes. Only if you want logging
*without* the rest of FTCUtils, depend on `:logger` alone instead.

One warning: `Logger` (this page) is the log system. `TelemetryLogger`
is a different thing — display lines for a human to read. See
[Telemetry lines]({{ '/docs/ftcutils/telemetry-logger/' | relative_url }}).

Next, learn how to [show lines on telemetry]({{ '/docs/ftcutils/telemetry-logger/' | relative_url }}).
