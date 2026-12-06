---
layout: page
library: behavior-architectures
topic: architecture-converter
permalink: /docs/behavior-architectures/architecture-converter/
title: ArchitectureConverter
description: Wrap a routine for a caller that uses a different behavior model.
---

`ArchitectureConverter` lives in the `ftc` module. Use it for an existing routine that you need to invoke from another architecture, not as a reason to mix models unnecessarily.

The wrapper becomes the routine's owner. Remove the original manual update path and test that start, completion, and cancellation propagate to the child. Review the [tagged FTC API guide](https://github.com/shlok-k720/BehaviorArchitectures/tree/v0.2.4/ftc#architectureconverter) for the supported conversion pairs.
