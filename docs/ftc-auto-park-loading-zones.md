---
layout: page
library: ftc-auto-park
topic: loading-zones
permalink: /docs/ftc-auto-park/loading-zones/
title: Loading-zone targets
description: Derive a parking target from a zone on the current default branch.
---

`ParkZone` (core, `com.rmsftc.autopark.util.ParkZone`) and its FTC facade helpers are **unreleased** on `main` — they exist in the source and in the changelog's Unreleased section, but no tagged release contains them. The zone is an axis-aligned rectangle; `parkTarget` computes a park target from the boundary inward, accounting for body extent and the requested inset.

```java
// Core: returns a Waypoint, heading 0.
Waypoint target = red.parkTarget(config, start, 3.0);
Waypoint target = red.parkTarget(config, start, 3.0, 141.5); // explicit field size for the wall clamp

// Facade (AutoPark, unreleased): returns a Pose / Path.
Pose target = park.parkTarget(BiobuzzField.redLoadingZone(), 3.0);
Path toZone = park.parkPathToZone(BiobuzzField.redLoadingZone(), 3.0);
Path toZoneDijkstra = park.parkPathToZone(BiobuzzField.blueLoadingZone(), 3.0,
        new DijkstraParkAlgorithm());
```

## The math

Ported exactly from the 20373 `Field.generatePathToLoadingZoneShortest`:

1. Take the closest point on the zone to the robot centre (a clamp, for a rect).
2. Move from it toward the zone centroid by `innerVal` + the body's extent along that inward direction (`halfExtent` = half-length × |dirX| + half-width × |dirY|), capped at the centroid — the target never passes the centroid.
3. Wall-clamp the centre so the whole body stays on the field (the centre stays half a robot from each wall, on the 141.5 in field by default).
4. The end heading is always 0.

That puts the **trailing** face — the face opposite the inward direction — `innerVal` inside the boundary. (The 20373 comment calls that face the leading face; the label is wrong. The code moves the centre by `innerVal + halfExtent`, which puts the trailing face `innerVal` in and the face that entered first `innerVal + 2 × halfExtent` in, before the centroid cap and the wall clamp bind.) The 20373 call site (`Robot.moveToParkZone`) uses `innerVal = 3` ("TODO TUNE INNER VAL", was 8); 3 in is the starting value here too.

A sim in the 20373 work put ~70.6% of a 17-in body inside the 12-in-wide zone from every approach tested — the most that fits, since the wall clamp holds the centre half a body off the wall (12 in of 17 in in the zone). Treat that as a sim prior, not a library guarantee.

## The zones

```java
ParkZone red = BiobuzzField.redLoadingZone();   // x 0-12, y 96-120 (12x24, west-wall anchored)
ParkZone blue = BiobuzzField.blueLoadingZone(); // x 129.5-141.5, y 21.5-45.5 (point-mirror in the 141.5 frame)
```

Blue is the point-mirror of red — (141.5 − x, 141.5 − y) — matching the live 20373 code exactly after the December 5, 2026 migration (`6e9ff80`).

> **Open question:** the red zone's y-range (96–120) is west-wall anchored in both the 144 and 141.5 frames, but whether it is south- or north-anchored is unresolved from the 141.5 migration in the upstream code. It affects blue equally, by mirror.

## Already overlapping

A robot already overlapping the zone is handled as a separate case, not as an ordinary target calculation. The overlap test counts edge-touching as overlap, matching JTS `intersects` as the 20373 code uses it; check it directly with `zone.overlapsRobot(config, start)`. Confirm which API you're using before choosing how to handle it: the core method throws `IllegalStateException` with the 20373 message ("Robot already overlaps the loading zone; no park path is required"), and the facade translates that condition to `NoRouteException` with the same message.

The target is an exact port, but the route to it is this library's own planner (A* by default), not 20373's clearance-checked transit path, so the two do not produce identical paths. `ParkZone` needs no JTS: for an axis-aligned rect the closest point is a clamp, the centroid is the midpoint, and overlap is a rect-rect test. The constructor throws `IllegalArgumentException` for an empty or inverted rect.
