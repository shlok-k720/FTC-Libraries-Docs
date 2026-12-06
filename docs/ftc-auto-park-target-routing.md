---
layout: page
library: ftc-auto-park
topic: target-routing
permalink: /docs/ftc-auto-park/target-routing/
title: Routing through known targets
description: Connect reachable targets with park legs.
---

`TargetRoutePlanner` (`com.rmsftc.autopark.follow.TargetRoutePlanner`) routes through targets whose field positions are already known, behind the shared `FollowAlgorithm` interface:

```java
@FunctionalInterface
public interface FollowAlgorithm {
    FollowResult follow(RobotConfig config, Waypoint start,
                        List<Waypoint> targets, Obstacle[] obstacles);
}
```

```java
FollowAlgorithm legs = new TargetRoutePlanner();                       // A* legs by default
FollowAlgorithm legs = new TargetRoutePlanner(new DijkstraParkAlgorithm()); // Dijkstra legs
FollowResult route = legs.follow(config, robotPose, targets, BiobuzzField.allObstacles(true));
```

Start here if you already know field positions and want a waypoint route rather than one fitted curve. For balls a camera sees right now, use [camera detections]({{ '/docs/ftc-auto-park/camera-detections/' | relative_url }}) instead; for one smooth curve through the targets, use [Weaver routing]({{ '/docs/ftc-auto-park/weaver-routing/' | relative_url }}).

## How it plans

Greedy nearest-neighbour ordering: from the current pose, repeatedly pick the nearest unvisited target and plan a park leg to it with the leg planner, concatenating the legs with the duplicate joint waypoint dropped. A target within 0.5 in of the current pose counts as already reached. The route is straight line legs — no curves — so its `FollowResult` has an empty control-point list, and its Pedro converter (`FollowPedroPath.toPath`) delegates to `ParkPaths`.

## Contract

Every `FollowAlgorithm` implementation holds the same contract:

- The route goes through every reachable target, in visit order, and never through an obstacle. The alliance midline is just another `Obstacle` — pass it in autonomous and the route stays on your side. The perimeter is a bounds, not an obstacle: the route is clamped inside `[margin, 141.5 − margin]`, margin = half the robot's largest side.
- A target no route can reach is reported in `getUnvisitedTargets()`, never silently dropped and never fatal to the rest of the route.
- The result is never null; an empty route is a `FollowResult` with an empty path.

## Pitfalls

- Greedy order is not guaranteed to minimize the whole route. A near target behind a wall can cost a long detour that a different order would avoid; the planner does not re-order after the fact.
- Inspect `getVisitedTargets()` and `getUnvisitedTargets()` before deciding whether a partial route is useful. A nonempty route does not imply all targets were reached, and `FollowPedroPath.toPath` throws `NoRouteException` when the route is empty (no targets, or none reachable) — check `getLastUnvisitedTargets()` afterwards (via `AutoPark`) for which targets were skipped.
- `TargetRoutePlanner` has no intake standoff — its legs go dead-on to each target. The Weaver planner's capture points are the standoff version.
- A leg that fails leaves that target unvisited and the route continues from the last reached point; the remaining legs are planned from there, not from the skipped target.
