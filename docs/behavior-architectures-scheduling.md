---
layout: page
library: behavior-architectures
topic: scheduling
permalink: /docs/behavior-architectures/scheduling/
title: Scheduling and cancellation
description: Drive the scheduler explicitly and inspect the result of a scheduling request.
---

Scheduling a command is not the same as executing it. If you own the standalone `cmdlib` loop, call `execute()` once per loop and `cancelAll()` when shutting it down. Nothing ticks `IScheduler.instance` automatically.

If you use `ArchitectureManager`, let it run its own scheduler instead of also ticking it yourself. Record `ScheduleResult` when an action fails to start; a competing requirement may reject it or leave it queued.
