---
layout: page
library: behavior-architectures
topic: leaf-nodes
permalink: /docs/behavior-architectures/leaf-nodes/
title: Action and condition nodes
description: Separate decisions from work that spans multiple ticks.
---

Use a `ConditionNode` for a test such as whether a sample is present. Use an `ActionNode` for work that starts, advances, and might need cleanup. A condition should not move a mechanism or schedule another action as a side effect.

```kotlin
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.bttree.nodes.ConditionNode
import com.rmsftc.utils.blackboard.Blackboard

val board = Blackboard()
val ready = ConditionNode("vision ready", board) { board.has("vision_result") }
check(ready.tick() == NodeStatus.FAILURE)
```

For a mechanism that takes time, start it once, return `RUNNING` until it reaches its goal, then return `SUCCESS`. Test that the end behavior runs if a parent switches away while the action is still running.
