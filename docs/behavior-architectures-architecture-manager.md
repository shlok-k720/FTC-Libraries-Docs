---
layout: page
library: behavior-architectures
topic: architecture-manager
permalink: /docs/behavior-architectures/architecture-manager/
title: ArchitectureManager
description: Give one manager ownership of trees, machines, and the scheduler.
---

`ArchitectureManager` supplies a shared blackboard and a scheduler. Build routines once, call `startAll()` at the start of the run, and call `tickAll()` in the loop. State machines need to be started; managed trees begin on their first tick.

Do not separately update a tree or scheduler that the manager already ticks. On reset, rebuild code that still holds references to the old blackboard rather than sharing state across unrelated runs.
