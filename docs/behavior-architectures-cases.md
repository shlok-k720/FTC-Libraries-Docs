---
layout: page
library: behavior-architectures
topic: cases
permalink: /docs/behavior-architectures/cases/
title: Built-in cases
description: Pick an instant, repeated, timed, or condition-based case.
---

| Case | Use it for |
| --- | --- |
| `InstantCase` | Run one action and move on. |
| `RunCase` | Run a task each tick; provide a separate transition. |
| `StartEndCase` | Pair entering a case with cleanup when leaving it. |
| `WaitCase` | Wait a duration in milliseconds without blocking the OpMode. |
| `WaitUntilCase` | Advance when a condition becomes true. |

Use `CaseBuilder` for a case that doesn't fit the built-ins. A builder with no transition logic can keep running indefinitely, so test the condition that moves it forward and what happens if the condition never becomes true.
