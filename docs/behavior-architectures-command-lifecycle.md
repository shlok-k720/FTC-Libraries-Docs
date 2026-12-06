---
layout: page
library: behavior-architectures
topic: command-lifecycle
permalink: /docs/behavior-architectures/command-lifecycle/
title: Command lifecycle
description: Separate one-time work, repeated work, status, and cleanup in cmdlib.
---

In `v0.2.4` `cmdlib`, `start()` runs on the first scheduled tick, `loop()` handles repeated work, and `status()` tells the scheduler whether the command is still running. `end(EndCondition)` receives a natural finish or interruption. A command cancelled before its first tick has not started, so its `end()` does not run.

Use the `Commands` factories for small actions and waits. For your own command, put work requiring cleanup in `start()` or `loop()`, not before scheduling it. Unit-test interruption as well as normal completion.
