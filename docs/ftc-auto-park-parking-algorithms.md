---
layout: page
library: ftc-auto-park
topic: parking-algorithms
permalink: /docs/ftc-auto-park/parking-algorithms/
title: Choosing a parking algorithm
description: Compare grid search and a visibility graph on the same scenario.
---

Both park planners implement one interface, so they are interchangeable wherever a `ParkAlgorithm` is taken — `BiobuzzPark.parkPath`, `AutoPark.parkPath`, and `TargetRoutePlanner` all accept either.

```java
@FunctionalInterface
public interface ParkAlgorithm {
    PathResult calculatePathToPark(RobotConfig config, Waypoint start,
                                   Waypoint end, Obstacle[] obstacles);
}
```

| Option | How it searches | Best for |
| --- | --- | --- |
| [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}) | 24×24 grid A* over the whole field, octile heuristic, line-of-sight verified legs, string-pulling smoothing. | The default. Finds routes through corridors the sparse graph cannot represent. |
| [Dijkstra]({{ '/docs/ftc-auto-park/dijkstra/' | relative_url }}) | Shortest path in a visibility graph over the start, the goal, and a 3×3 lattice of fixed points. | The algorithm A* replaced. Fewer waypoints, but a corridor can exist in the real field without being represented by the graph. |

Both take the raw obstacles and inflate them by the robot's half-diagonal plus clearance (1.0 in by default; pass `clearanceIn` to the constructor to change it). Both return the exact start and goal poses as the first and last waypoints, with intermediate headings pointing toward the next point, and both return an **empty path** when no route exists — start or goal inside the forbidden space, or the goal unreachable. They do not throw on a failed search; the `ftc` wrappers (`BiobuzzPark`, `AutoPark`) translate a short result into `NoRouteException`.

## Comparing them

Use the same dimensions, raw obstacles, start, and goal for comparison. Inspect the actual segments rather than comparing waypoint counts alone — A* intermediate points sit at cell centres and are smoothed after the search, while Dijkstra legs run between lattice points. Keep a safe fallback for inputs that produce no route; neither search certifies the robot's physical motion.

## Limits both share

- The field size is a constant in each algorithm (141.5 in), not threaded through `ParkAlgorithm`. On a different field the grid and lattice would need the size passed in.
- Neither planner knows about the field walls as obstacles — the walls are a bounds, and the park legs no longer plan outside the real boundary.
- A route is a sequence of centre poses. It says nothing about whether the follower can track it, or about mechanisms extending past the footprint.
