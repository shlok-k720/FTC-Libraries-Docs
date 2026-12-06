---
layout: page
library: ftc-auto-park
topic: follow-results
permalink: /docs/ftc-auto-park/follow-results/
title: Reading follow results
description: Distinguish path points, curve handles, and unreachable targets.
---

`FollowResult` (`com.rmsftc.autopark.follow.FollowResult`) is the one result type for both known-target planners — the sequencer and the smooth-curve planner used to have one each, with the same two target lists; the only difference is the control points. It also implements `PathResult`, so it works anywhere a plain waypoint result works. All four lists are unmodifiable copies.

```java
public FollowResult(List<Waypoint> path, List<Waypoint> controlPoints,
                    List<Waypoint> visitedTargets, List<Waypoint> unvisitedTargets)
public FollowResult(List<Waypoint> path, List<Waypoint> visitedTargets,
                    List<Waypoint> unvisitedTargets) // no control points (a line-leg route)
```

## The four lists

| Method | Contents |
| --- | --- |
| `getPath()` | The route as waypoints, usable anywhere a plain `PathResult` works. For the Weaver planner these are sampled waypoints along the curve; for the leg planner they are the line legs. |
| `getControlPoints()` | The Bézier chain behind the route — or empty for the leg planner, whose route is straight line legs with no curves. |
| `getVisitedTargets()` | Targets the route visits, in visit order (the caller's objects). |
| `getUnvisitedTargets()` | Targets no route could reach, in the order they were attempted. |

A nonempty route does not imply that all targets were reached. Check `getUnvisitedTargets()` before deciding whether a partial route is useful, and before passing the route to Pedro — `FollowPedroPath.toPath` throws `NoRouteException` on an empty route, and `AutoPark` re-exposes the last route's targets as Poses via `getLastVisitedTargets()` / `getLastUnvisitedTargets()` even when the conversion throws.

## Control points are not driving points

`getControlPoints()` is separate from `getPath()`. On a cubic chain only every third point is a key point — the start, then one capture point per visited target — and the others shape the curve. Their headings are `NaN`: they are positions only, not driving headings. Do not treat them as waypoints the robot should drive through; the Pedro converter translates the chain into Bézier segments, and the sampled `getPath()` waypoints exist so the result is also a plain `PathResult`. The line-leg planner returns an empty control-point list.

The result is never null: an empty route is a `FollowResult` with an empty path, an empty control-point list, and the targets split between visited and unvisited as attempted.
