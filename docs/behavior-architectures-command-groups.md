---
layout: page
library: behavior-architectures
topic: command-groups
permalink: /docs/behavior-architectures/command-groups/
title: Command groups
description: Choose how work runs together and what ends the group.
---

| Group | When it ends |
| --- | --- |
| Sequential | The last child finishes, after each child runs in order. |
| Parallel | Every child finishes. |
| Parallel race | Any child finishes; the others are interrupted. |
| Parallel deadline | The chosen deadline child finishes; remaining children are interrupted. |

```kotlin
import com.rmsftc.cmdlib.cmd.Commands

val routine = Commands.sequence(
    Commands.print("Before delay"),
    Commands.waitMs(250),
    Commands.print("After delay")
)
```

Schedule `routine` and keep ticking the [scheduler]({{ '/docs/behavior-architectures/scheduling/' | relative_url }}) during the delay.

Before adding children that run concurrently, check their requirements. A deadline is useful when a background action should last only as long as the primary task. Test that interrupted children clean up even when they would normally run longer.
