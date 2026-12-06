---
layout: page
library: ftcutils
topic: geometry
permalink: /docs/ftcutils/geometry/
title: Pedro-compatible geometry
description: Work with mutable poses and vectors alongside Pedro Pathing.
---

FTCUtils `Pose` and `Vector` extend Pedro's corresponding types; its `Vector2D` wraps Pedro's and provides `toPedro()` and `fromPedro()` conversions. FTCUtils instances are mutable. Make a snapshot before handing a pose to code that needs the coordinates to stay fixed.

The `v0.1.3` code compiles against Pedro core `3.0.2` without bundling it. Supply compatible Pedro core using your project's Pedro dependency and repository setup; do not add a second, mismatched Pedro version just to satisfy an import.
