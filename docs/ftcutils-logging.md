---
layout: page
library: ftcutils
topic: logging
permalink: /docs/ftcutils/logging/
title: Logging and telemetry
description: Distinguish shared log events from formatted telemetry output.
---

`com.rmsftc.utils.logger.Logger` dispatches captioned events to `LogSystem` sinks. `com.rmsftc.utils.telemetry.Logger` is a different interface for text output. Use fully qualified names when both are needed in one file.

Use a `StringLogger` to inspect text in JVM tests and `TelemetryLogger` for FTC telemetry. `HtmlLogger` escapes ordinary logged text; use its HTML path only for intentionally formatted markup.
