---
layout: page
library: behavior-architectures
topic: behavior-trees
permalink: /docs/behavior-architectures/behavior-trees/
title: Behavior-tree lifecycle
description: Tick the root and distinguish running, success, and failure.
---

Use `BehaviorNode` to model work that can run over multiple loops. `RUNNING` asks the parent to tick again, `SUCCESS` reports that the goal was met, and `FAILURE` lets the parent choose an alternative or report failure. Do not return success merely because work started.

Call `tick()` on the root once per loop unless `ArchitectureManager` owns it. Nodes can be invalidated before they finish. Include cleanup in the node's end behavior so a branch that loses priority stops the work it began.
