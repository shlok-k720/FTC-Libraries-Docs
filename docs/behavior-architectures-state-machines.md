---
layout: page
library: behavior-architectures
topic: state-machines
permalink: /docs/behavior-architectures/state-machines/
title: State machines
description: Identify states, select the first case, and tick the active case.
---

A `StateMachine` runs one `Case` at a time. `State.of("READY")` and `State.of` on an enum constant named `READY` produce the same state name; avoid accidentally defining both as separate cases.

Call `start()` once to enter the first case, or use `start(State)` to choose a specific state. Call `update()` on each loop. Log `getCurrentState()` when debugging a route through the machine, and use `isFinished()` to tell normal completion from a routine that simply stayed in its current case.
