---
layout: page
library: ftc-auto-park
topic: field-perimeter
permalink: /docs/ftc-auto-park/field-perimeter/
title: Field perimeter
description: Represent wall limits and distinguish the wall buffer from obstacle clearance.
---

`FieldPerimeter` represents the rectangle bounded by `minX`, `minY`, `maxX`, and `maxY`, plus a wall buffer measured in inches. Use it with leave planning to decide whether the robot footprint is clear of a wall.

The wall buffer is measured from the footprint edge, not the robot center. The park algorithms have their own BIOBUZZ-sized search space; changing the perimeter does not resize their parking grids.
