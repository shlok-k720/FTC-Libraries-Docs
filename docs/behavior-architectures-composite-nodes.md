---
layout: page
library: behavior-architectures
topic: composite-nodes
permalink: /docs/behavior-architectures/composite-nodes/
title: Sequence, fallback, and parallel nodes
description: Choose how a parent advances through its children.
---

Use a sequence when steps must succeed in order. Use a fallback when a second strategy should run after the first fails. A reactive selector reevaluates priorities, which can invalidate a still-running lower-priority child.

A parallel node needs a policy that determines its result from the child results. Decide whether all branches or only a subset need to succeed, and test how the node handles a branch that keeps returning `RUNNING`.
