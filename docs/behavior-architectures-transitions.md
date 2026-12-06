---
layout: page
library: behavior-architectures
topic: transitions
permalink: /docs/behavior-architectures/transitions/
title: Transitions and cleanup
description: Know when a state change takes effect and where to stop the old work.
---

A case can request `transition(State)` or `transitionToNext()` while it runs. The transition is applied at the end of the current tick. Advancing past the last case finishes the machine.

Use `onStart()` for entry work, `onExecute()` for repeated work, and `onTransition(Case other)` for exit cleanup. The next case can be `null` when the machine stops or finishes. Test that every transition out of a case releases anything it started, not just the normal transition.
