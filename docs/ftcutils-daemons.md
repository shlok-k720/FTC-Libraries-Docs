---
layout: page
library: ftcutils
topic: daemons
permalink: /docs/ftcutils/daemons/
title: Daemons
description: Register loop tasks and understand ClockManager timing.
---

`DaemonManager` discovers methods annotated with `@FTCDaemon` through Sloth. Use a public static method with no arguments and a `void` return for a Java daemon. Discovery order is unspecified; do not rely on one daemon being found before another.

`ClockManager` is an example daemon that snapshots time and exposes elapsed seconds. If it is not discovered, verify the Sloth dependency and registration before trusting its timing in a control loop.
