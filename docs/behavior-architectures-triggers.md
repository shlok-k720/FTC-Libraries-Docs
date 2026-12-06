---
layout: page
library: behavior-architectures
topic: triggers
permalink: /docs/behavior-architectures/triggers/
title: Triggers and debounce
description: Choose edge or held behavior for a condition polled by the scheduler.
---

Use `onTrue` for a false-to-true transition, `onFalse` for release, and `whileTrue` when command lifetime should follow the condition. Conditions can be combined with `and`, `or`, and `negate`, or debounced with a duration in milliseconds.

Test four stages with a controllable boolean: initially false, pressed, held, and released. The scheduler must be running for a trigger to see those changes. Keep the condition itself cheap and free of side effects.
