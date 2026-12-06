---
layout: page
library: behavior-architectures
topic: architectural-opmode
permalink: /docs/behavior-architectures/architectural-opmode/
title: ArchitecturalOpMode
description: Use the managed LinearOpMode lifecycle instead of a second update loop.
---

`ArchitecturalOpMode` owns its `runOpMode()` implementation. Override `onInit()` for hardware setup, `build(ArchitectureManager)` for routine construction, and `onLoop()` for work outside the registered architectures.

Test initialization, starting, and early stop with a passive routine first. If you do not want the base class to own the lifecycle, use [ArchitectureManager]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}) from your existing OpMode instead.
