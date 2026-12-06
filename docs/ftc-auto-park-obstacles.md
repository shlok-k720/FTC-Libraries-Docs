---
layout: page
library: ftc-auto-park
topic: obstacles
permalink: /docs/ftc-auto-park/obstacles/
title: Obstacles and clearance
description: Pass raw footprints rather than geometry that was already expanded.
---

Use `Obstacle.rect`, `circle`, or `polygon` to describe a forbidden region in field inches. The constructor also accepts a JTS `Geometry`.

Parking algorithms enlarge obstacles using the robot's half-diagonal plus a clearance margin. Passing a footprint that already includes this inflation double-counts it and can close otherwise usable corridors. To diagnose an empty route, inspect whether the expanded geometry covers the start or goal.
