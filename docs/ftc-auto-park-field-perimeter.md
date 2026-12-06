---
layout: page
library: ftc-auto-park
topic: field-perimeter
permalink: /docs/ftc-auto-park/field-perimeter/
title: Field perimeter
description: Represent wall limits and distinguish the wall buffer from obstacle clearance.
---

`FieldPerimeter` (`com.rmsftc.autopark.leave.FieldPerimeter`, Kotlin) is the field rectangle a robot must leave, plus the buffer that decides when it counts as touching a wall.

```kotlin
class FieldPerimeter(
    val minX: Double,   // west wall x, field inches
    val minY: Double,   // south wall y
    val maxX: Double,   // east wall x
    val maxY: Double,   // north wall y
    val bufferIn: Double // extra buffer (in) on top of the robot's half-size
) {
    constructor(sizeIn: Double, bufferIn: Double) : this(0.0, 0.0, sizeIn, sizeIn, bufferIn)
    val width: Double get() = maxX - minX
    val height: Double get() = maxY - minY
}
```

The BIOBUZZ preset is `BiobuzzField.perimeter()`: the 141.5×141.5 field with a 3.0 in buffer. `BiobuzzField.perimeter(buffer)` takes a custom buffer.

## Touching a wall

The robot counts as touching while its footprint **edge** is strictly within `bufferIn` of any wall — the same rule as the 20373 codebase's `LeaveZone`. The check is on the footprint edge, not the robot centre, and not on the field rectangle itself. The footprint is the axis-aligned `botWidth` × `botLength` rectangle centred on the pose, so a robot whose centre is less than half its width from a wall is touching it.

`LeaveZoneAlgorithm` exposes the rule directly, so you can test it without planning:

```java
double gap = algorithm.distanceToNearestWall(config, pose, perimeter);
// Positive while clear, 0 with the edge on the wall, negative if the footprint crosses it.
boolean touching = algorithm.isTouchingWall(config, pose, perimeter);
```

## Perimeter vs. obstacle clearance

The wall buffer and the obstacle clearance are different numbers for different jobs:

| | Wall buffer (`FieldPerimeter.bufferIn`) | Obstacle clearance (`clearanceIn`) |
| --- | --- | --- |
| Used by | Leave planning | A* and Dijkstra park planning |
| Measured from | Footprint edge to the wall | Robot centre, via the half-diagonal inflation |
| BIOBUZZ default | 3.0 in | 1.0 in beyond the half-diagonal |

The park algorithms have their own BIOBUZZ-sized search space; changing the perimeter does not resize their parking grids, and the perimeter is not passed to them at all. Conversely, the follow planners do not take a perimeter — they clamp the route inside `[margin, 141.5 − margin]`, margin = half the robot's largest side. The perimeter is a bounds, not an obstacle: do not add wall rectangles to the obstacle list.
