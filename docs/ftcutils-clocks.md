---
layout: page
library: ftcutils
topic: clocks
permalink: /docs/ftcutils/clocks/
title: Clocks and elapsed time
description: Use a monotonic clock for elapsed time and inject a clock in tests.
---

`Clock.SYSTEM` uses `System.nanoTime()`. Its readings are useful for measuring intervals, not for displaying wall-clock dates. Use `nowNanos()` when an API accepts raw nanoseconds and convert explicitly at interfaces expecting seconds or milliseconds.

Use a controllable `Clock` in tests instead of delaying the test thread. On the FTC side, `ClockManager` exposes loop timing; see [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }}) before relying on it.
