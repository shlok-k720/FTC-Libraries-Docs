---
layout: page
library: ftcutils
topic: telemetry-logger
permalink: /docs/ftcutils/telemetry-logger/
title: Telemetry lines
description: Show lines of text to a human — and how that differs from logging.
---

Two different things have similar names, so first, the difference:

- **`Logger`** ([Logging]({{ '/docs/ftcutils/logging/' | relative_url }}))
  is the log system: recorded events with labels, levels, and types,
  sent to sinks like files and telemetry.
- **`TelemetryLogger`** (this page) is display lines: text a human
  reads right now, like "Ready" on the driver station.

If you are recording what happened, use `Logger`. If you are showing
a line to the driver, use a `TelemetryLogger`.

## The smallest example

{% capture java_code %}
import com.rmsftc.utils.telemetry.MultipleTelemetryLogger;
import com.rmsftc.utils.telemetry.StringTelemetryLogger;
import com.rmsftc.utils.telemetry.SystemTelemetryLogger;
import com.rmsftc.utils.telemetry.TelemetryLogger;

// Show each line in two places at once: the console, and a
// string you can read back later.
TelemetryLogger display = new MultipleTelemetryLogger(
        new SystemTelemetryLogger(), new StringTelemetryLogger());
display.log("ready");
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.telemetry.MultipleTelemetryLogger
import com.rmsftc.utils.telemetry.StringTelemetryLogger
import com.rmsftc.utils.telemetry.SystemTelemetryLogger
import com.rmsftc.utils.telemetry.TelemetryLogger

// Show each line in two places at once: the console, and a
// string you can read back later.
val display: TelemetryLogger = MultipleTelemetryLogger(
    SystemTelemetryLogger(), StringTelemetryLogger())
display.log("ready")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The family:

- `SystemTelemetryLogger` — prints to the console.
- `StringTelemetryLogger` — collects lines into a string you can
  read back (handy in tests).
- `MultipleTelemetryLogger` — sends each line to several loggers.
- `AdvancedTelemetryLogger` / `HtmlTelemetryLogger` — lines with
  simple HTML formatting (bold, lists) for screens that render it.
- `FtcTelemetryLogger` — writes to FTC telemetry, the driver station
  text. You still call `telemetry.update()` once per loop yourself;
  it only adds the lines.

Menus use a `TelemetryLogger` to show their questions — see
[Selection menus]({{ '/docs/ftcutils/selection-menus/' | relative_url }}).

## Coming from v0.1.4: the rename

In `v0.1.4` the telemetry interface was also called `Logger`, which
clashed with the log system's `Logger`. In `v0.2.0` the whole family
was renamed. Update your imports:

| Old name (v0.1.4) | New name (v0.2.0) |
| --- | --- |
| `com.rmsftc.utils.telemetry.Logger` | `com.rmsftc.utils.telemetry.TelemetryLogger` |
| `MultipleLogger` | `MultipleTelemetryLogger` |
| `StringLogger` | `StringTelemetryLogger` |
| `SystemLogger` | `SystemTelemetryLogger` |
| `AdvancedLogger` | `AdvancedTelemetryLogger` |
| `HtmlLogger` | `HtmlTelemetryLogger` |
| `com.rmsftc.utils.ftc.telemetry.TelemetryLogger` | `com.rmsftc.utils.ftc.telemetry.FtcTelemetryLogger` |

The log system's `com.rmsftc.utils.logger.Logger` did not change.

Next, learn how to [ask the driver questions before autonomous]({{ '/docs/ftcutils/selection-menus/' | relative_url }}).
