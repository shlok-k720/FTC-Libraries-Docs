---
layout: page
library: ftcutils
topic: logging
permalink: /docs/ftcutils/logging/
title: Logging and telemetry
description: Distinguish shared log events from formatted telemetry output.
---

There are two different `Logger` types in FTCUtils, in different modules and packages. Do not confuse them.

## `core`: the log-event bus — `com.rmsftc.utils.logger.Logger`

A static log-event bus: code anywhere calls `Logger.log(caption, data)` with a caption and details, and every attached `LogSystem` receives the event with a timestamp. When nothing is attached, logging is a no-op, so hot paths (for example, behavior-tree ticks) can log unconditionally.

```java
import com.rmsftc.utils.logger.Logger;
import com.rmsftc.utils.logger.LogSystem;

Logger.attachLogger((caption, data, timestampMs) ->
        System.out.println(timestampMs + " [" + caption + "] " + data));
Logger.log("shooter", "target 20.0, measured 19.8");
Logger.removeLogger(mySink);
Logger.reset(); // detach everything
```

| Member | Behavior |
| --- | --- |
| `Logger.log(String caption, String data)` | Dispatches the event to every attached sink. Both arguments must be non-null. Skips the timestamp and the iteration entirely when nothing is attached. |
| `Logger.attachLogger(LogSystem...)` / `attachLogger(LogSystem)` | Attaches one or more sinks (stored in a `CopyOnWriteArraySet`, so attaching during a dispatch is safe). |
| `Logger.removeLogger(LogSystem)` | Detaches a sink. |
| `Logger.reset()` | Detaches every sink. |
| `LogSystem` | The sink interface: `log(String caption, String data, double timeStampMs)` — the timestamp is a Unix epoch time in milliseconds. |

This is the generic equivalent of BehaviorArchitectures' `util` Logger, kept API-compatible (minus that library's own caption constants, which stay with it) so that library can swap its `util` module for this one later.

## `telemetry`: text output — `com.rmsftc.utils.telemetry.Logger`

A different interface for text output: one method, `log(String message)`. Use fully qualified names when both are needed in one file.

| Sink | Behavior |
| --- | --- |
| `SystemLogger` | Prints each message to standard output. |
| `StringLogger` | Collects messages in memory — for tests, and for code that wants to render its log somewhere else later. `getLines()` returns an unmodifiable copy in order; `clear()` empties it; `toString()` joins all messages with newlines. |
| `MultipleLogger` | Forwards every message to several loggers. `new MultipleLogger(loggers...)`, `add(logger)`, or the `MultipleLogger.of(loggers...)` factory. |

Use a `StringLogger` to inspect text in JVM tests and `TelemetryLogger` for FTC telemetry (below).

## HTML logging — `com.rmsftc.utils.telemetry.html`

`AdvancedLogger` extends the telemetry `Logger` with `logHTML(String html)` — for sinks that render HTML, like FTC Dashboard telemetry. Plain `log(String)` messages are treated as text (implementations escape them); `logHTML(String)` passes markup through as-is.

`Html` is a tiny static HTML string builder: `escape(text)` escapes `&`, `<`, and `>`; `bold(text)` / `italic(text)` wrap escaped text in `<b>` / `<i>`; `br()` / `hr()` return `<br/>` / `<hr/>`; `line(text)` is escaped text followed by a line break; `list(items...)` builds an escaped `<ul>`.

`HtmlLogger` is an `AdvancedLogger` that accumulates HTML in a buffer: plain `log(message)` calls are escaped and followed by a line break, `logHTML(html)` markup is appended as-is. Read the result with `toString()` (for example, to hand to FTC Dashboard telemetry) and reset it with `clear()`. `HtmlLogger` escapes ordinary logged text; use its HTML path only for intentionally formatted markup — never pass untrusted text through `logHTML`.

## FTC: `TelemetryLogger` — `com.rmsftc.utils.ftc.telemetry.TelemetryLogger`

An `AdvancedLogger` backed by an FTC `Telemetry`: plain messages become telemetry lines (`telemetry.addLine(message)`), and HTML is passed through as-is (FTC Dashboard renders it). `logBold(message)` is a convenience that logs a bold HTML line via `Html.bold`.

```java
import com.rmsftc.utils.ftc.telemetry.TelemetryLogger;
import com.rmsftc.utils.telemetry.Logger;

Logger logger = new TelemetryLogger(FtcDashboard.getInstance().getTelemetry());
```

For FTC Dashboard, construct it with the dashboard's telemetry from robot code — this library does not depend on the Dashboard itself, so the dashboard dependency is the consumer's. Remember to call `telemetry.update()` in the OpMode loop; `TelemetryLogger` only adds lines.
