---
layout: page
library: ftc-auto-park
topic: waypoints
permalink: /docs/ftc-auto-park/waypoints/
title: Waypoints and coordinates
description: Keep inch-based positions and radian headings consistent at the planner boundary.
---

`Waypoint` (`com.rmsftc.autopark.util.Waypoint`) is the core module's pose type: three public final fields, immutable once constructed.

```java
public final double x;        // field inches
public final double y;        // field inches
public final double heading;  // radians
```

Construct it with `new Waypoint(x, y, heading)`. Positions are field inches and headings are radians, on both the core and Pedro sides — see [Pedro pose conversions]({{ '/docs/ftc-auto-park/pose-conversions/' | relative_url }}).

## Display vs. value

`toString()` prints the heading in **degrees** — `(24.00, 72.00, 90.00)` means a heading of π/2 radians. Do not copy printed heading values back into the constructor as radians; convert first (`Math.toRadians(degrees)`). `asArray()` and `asList()` return the raw values in radians, in `x, y, heading` order.

## Coordinate frame

Use the same origin and axes for the robot pose, targets, obstacles, and wall bounds. The BIOBUZZ preset uses the 141.5×141.5-inch field with the origin at the southwest corner: x grows east, y grows north, heading 0 faces east (+x) and grows counter-clockwise. The core does not check your frame — a mirrored obstacle list or a degree-valued heading plans a confident route to the wrong place.

Before trying a full route, check one known field position and heading with the Pedro conversion, and confirm the first and last waypoints of a planned route are the exact start and goal you passed in. The park algorithms return the exact start and goal poses as the first and last waypoints, with intermediate waypoints in between; intermediate headings point toward the next waypoint.
