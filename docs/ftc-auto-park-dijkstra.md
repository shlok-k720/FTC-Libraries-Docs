---
layout: page
library: ftc-auto-park
topic: dijkstra
permalink: /docs/ftc-auto-park/dijkstra/
title: Dijkstra parking
description: Plan with a sparse visibility graph and know its limits.
---

`DijkstraParkAlgorithm` (`com.rmsftc.autopark.algorithms.DijkstraParkAlgorithm`) is Dijkstra's algorithm over a visibility graph, ported from the 20373 codebase's old `DijkstraPathfinder` — the park algorithm A* replaced in November 2026. It is kept as the alternate leg planner for `BiobuzzPark`, `AutoPark`, and `TargetRoutePlanner`.

```java
public DijkstraParkAlgorithm()                    // default 1.0 in clearance beyond the half-diagonal
public DijkstraParkAlgorithm(double clearanceIn)  // extra real clearance (in) beyond the half-diagonal

PathResult result = new DijkstraParkAlgorithm()
        .calculatePathToPark(config, start, end, obstacles);
```

## The graph

The nodes are the exact start, the exact goal, and a 3×3 lattice of fixed waypoints — 18, 70.75, and 123.5 in on each axis, i.e. one point 18 in from each wall and one on the field centre (70.75), per axis. Two nodes are joined when they have a clear line of sight past the forbidden space (raw obstacles inflated by the robot's half-diagonal plus clearance), weighted by their straight-line distance; Dijkstra's search then finds the shortest route through that graph.

The lattice was pulled 6 in closer to the field edge than a 24 / 70.75 / 117.5 lattice, so park routes keep a wider berth around the hive instead of cutting through the central band.

## Why obstacle corners are not nodes

Obstacle corners are deliberately **not** graph nodes. They used to be, and Dijkstra routed through the hive corners (the shortest path), which put the robot's body within the safety buffer and clipped the hive. With only start, end, and the 9 lattice points, routes are forced out to the lattice and stay clear of the hive. The forbidden space is still used for the line-of-sight checks.

## Limits

The graph does not contain every obstacle corner. A corridor can exist in the real field without being represented by the graph, so a Dijkstra empty path does not prove the field is impassable — compare its result with [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}) before attributing a failed search solely to the physical layout. `calculatePathToPark` returns an empty path when no route exists (start or goal pose inside the forbidden space, or the goal unreachable in the graph). The `ftc` wrappers translate a result with fewer than 2 waypoints into `NoRouteException`.
