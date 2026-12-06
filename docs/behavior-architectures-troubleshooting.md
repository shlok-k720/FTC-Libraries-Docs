---
layout: page
library: behavior-architectures
topic: troubleshooting
permalink: /docs/behavior-architectures/troubleshooting/
title: Troubleshooting
description: Diagnose a command that never starts, a stalled machine, or a stuck tree.
---

| Symptom | What to inspect |
| --- | --- |
| Command never starts | Is `execute()` or `tickAll()` being called? Did the scheduling request report a conflict? |
| Machine stays in one case | Was it started? Does the transition condition ever become true? |
| Tree never finishes | Log each leaf's `NodeStatus` and check which child keeps returning `RUNNING`. |
| An action runs twice each loop | Pick one update owner: the base OpMode, the manager, or your manual loop. |
| `cmd1` and `cmdlib` imports disagree | Compare source and dependency versions. These guides describe `cmdlib` in `v0.2.4`. |
