---
layout: page
library: ftc-auto-park
topic: a-star
permalink: /docs/ftc-auto-park/a-star/
title: A* parking
description: Plan with a grid and understand why a legal endpoint may be unreachable.
---

`AStarParkAlgorithm` (`com.rmsftc.autopark.algorithms.AStarParkAlgorithm`) is the 20373 park algorithm, ported from `AStarPathfinder`, which replaced the visibility-graph `DijkstraPathfinder` in November 2026. It is the default in `BiobuzzPark`, in `AutoPark.biobuzz`, and in `TargetRoutePlanner`.

```java
public AStarParkAlgorithm()                    // default 1.0 in clearance beyond the half-diagonal
public AStarParkAlgorithm(double clearanceIn)  // extra real clearance (in) beyond the half-diagonal

PathResult result = new AStarParkAlgorithm()
        .calculatePathToPark(config, start, end, obstacles);
```

## The grid

The grid covers the 141.5×141.5 in field in 24 cells per side — 576 cells, each 141.5 / 24 ≈ 5.90 in. A cell is blocked iff its centre point lies inside the forbidden geometry (raw obstacles inflated by the robot's half-diagonal plus clearance). Movement is 8-directional with the standard octile heuristic, and a diagonal step is allowed only when both orthogonal neighbour cells are free, so the path never cuts the corner of a blocked cell.

A smoothing pass then skips intermediate grid points when the longer segment is clear — the returned route is a short list of verified straight legs, not a cell-by-cell staircase.

## Guarantees

Every segment of the returned path is verified by line of sight against the forbidden geometry: neighbour steps are checked during the search, the exact start/end legs are checked when their search cells are chosen, and the smoothing pass only keeps verified segments. The robot centre therefore never enters the forbidden interior, and the body keeps whatever clearance the caller built into the forbidden space.

## When the endpoint's cell is blocked

If the exact endpoint is outside the expanded obstacles but its grid cell centre is not, the planner looks for an accessible nearby cell — it starts the search from the nearest free cell visible from the exact pose instead of giving up. Poses that sit just outside an inflated obstacle still route. Start and goal in the same cell take the direct shot when it is clear, detour through a neighbouring cell when it is not, and give up when no neighbour is visible from both endpoints.

## Empty path

`calculatePathToPark` returns an empty path when no route exists: start or goal pose inside the forbidden space, no reachable search cell, or the search cannot reach the goal. An empty path still means the planner found no route for those inputs — check the geometry (is an endpoint inside an inflated obstacle?) before comparing against another algorithm. The `ftc` wrappers translate a result with fewer than 2 waypoints into `NoRouteException`.

The grid is built for the 141.5 in BIOBUZZ field. On a different field the grid would need the field size threaded through — the `ParkAlgorithm` interface does not carry it yet.
