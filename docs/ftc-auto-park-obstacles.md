---
layout: page
library: ftc-auto-park
topic: obstacles
permalink: /docs/ftc-auto-park/obstacles/
title: Obstacles and clearance
description: Pass raw footprints rather than geometry that was already expanded.
---

`Obstacle` (`com.rmsftc.autopark.util.Obstacle`) is one forbidden region on the field, as a JTS `Geometry`. Always pass the **raw footprint** — the planners inflate it themselves.

```java
Obstacle hive = Obstacle.rect(43.75, 50.0, 49.75, 94.0);   // minX, minY, maxX, maxY
Obstacle disc = Obstacle.circle(70.75, 70.75, 6.0);         // centre x, centre y, radius
Obstacle poly = Obstacle.polygon(new Coordinate(0, 0),
        new Coordinate(10, 0), new Coordinate(5, 8));       // at least 3 points, closed automatically
Obstacle any  = new Obstacle(jtsGeometry);                  // any JTS geometry
```

`geometry()` returns the underlying JTS geometry. `circle` buffers a JTS point, so the disc is a polygon approximation, not a true circle.

## Inflation: the forbidden space

The park algorithms build the forbidden space from your obstacles before searching: the union of the raw obstacles, inflated by the robot's half-diagonal plus clearance, with mitre joins — the same inflation the 20373 codebase builds in `Field.transitWaypoints`, where the radius is `hypot(botLength, botWidth) / 2` plus `TRANSIT_CLEARANCE_INCHES = 1.0`.

```java
// PathfinderSupport.forbiddenSpace — shared by A* and Dijkstra:
double radius = Math.hypot(config.getBotLength(), config.getBotWidth()) / 2.0 + clearanceIn;
```

The default clearance is 1.0 in beyond the half-diagonal; both park algorithms take an optional `clearanceIn` constructor argument to change it. Passing a footprint that already includes this inflation double-counts it and can close otherwise usable corridors. To diagnose an empty route, inspect whether the expanded geometry covers the start or goal — a start or goal inside the forbidden space returns an empty path.

## Line of sight

A segment has line of sight when it stays out of the forbidden interior. Touching a boundary at an endpoint is allowed; entering an interior is not. Every segment of an A* result is verified this way, and Dijkstra only connects node pairs with clear line of sight. The follow planners use the same idea differently: `IntakeBallPath`'s `Obstacle[]` overload drops a ball estimated inside an obstacle grown by 1.0 in, or across one from the robot.

## What is not an obstacle

The field walls are a bounds, not an obstacle — see [Field perimeter]({{ '/docs/ftc-auto-park/field-perimeter/' | relative_url }}). Do not add wall rectangles to the obstacle list; the follow planners clamp inside the bounds, and a wall obstacle would block every start and target near a wall. The alliance midline *is* passed as an obstacle in autonomous — see the [BIOBUZZ field preset]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).
