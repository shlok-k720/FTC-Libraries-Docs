---
layout: page
library: ftc-auto-park
topic: waypoints
permalink: /docs/ftc-auto-park/waypoints/
title: Waypoints and coordinates
description: Keep inch-based positions and radian headings consistent at the planner boundary.
---

`Waypoint` holds `x`, `y`, and `heading`. Use field inches for positions and radians for heading; the `toString()` display converts heading to degrees. Do not copy printed heading values back into the constructor as radians.

Use the same origin and axes for the robot pose, target, obstacles, and wall bounds. Before trying a full route, check one known field position and heading with the [Pedro conversion]({{ '/docs/ftc-auto-park/pose-conversions/' | relative_url }}).
