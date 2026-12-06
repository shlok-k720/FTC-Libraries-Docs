---
layout: page
library: behavior-architectures
topic: decorators
permalink: /docs/behavior-architectures/decorators/
title: Tree decorators
description: Wrap a child with timeout, retry, repeat, or result handling.
---

Use `RetryNode` for a bounded repeat after failure and `RepeatNode` when repeating work is the goal. `InverterNode` flips success and failure; `SucceederNode` can mask failure, so don't use it around a mandatory precondition.

In `v0.2.4`, `TimeoutNode` accepts an injectable clock. Test behavior before and after the deadline with a fake clock, including cleanup of a child that was still running when the deadline elapsed.
