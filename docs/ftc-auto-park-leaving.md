---
layout: page
library: ftc-auto-park
topic: leaving
permalink: /docs/ftc-auto-park/leaving/
title: Leaving a wall
description: Move the footprint clear without treating leave planning as obstacle avoidance.
---

`LeaveZoneAlgorithm` (`com.rmsftc.autopark.leave.algorithms.LeaveZoneAlgorithm`) implements `LeaveAlgorithm` — "Leave" (the robot scores by moving away from the field wall it started against), ported from the 20373 codebase's `LeaveZone`. The hardcoded 144×144 field and 3 in margin of the original are replaced by the `FieldPerimeter` the caller passes in.

```java
@FunctionalInterface
public interface LeaveAlgorithm {
    PathResult calculatePathToLeave(RobotConfig config, Waypoint start,
                                    FieldPerimeter fieldPerimeter);
}

PathResult result = new LeaveZoneAlgorithm()
        .calculatePathToLeave(config, start, BiobuzzField.perimeter());
```

## What it does

The leave target is the shortest move that stops touching: the centre projected (clamped per axis) into the clear region — the rectangle where the footprint clears the wall buffer. A robot against one wall slides straight out from it; a robot in a corner moves diagonally to the corner of the clear region. **Heading is preserved**; only the centre moves.

If the footprint is already clear, the core result contains only the start point — it does not require a move. That is not an error at the core level, but the `ftc` wrappers treat it as one: `BiobuzzPark.leavePath` and `AutoPark.leavePath` throw `NoRouteException` ("Robot is already clear of the walls ...; nothing to leave") when the result has fewer than 2 waypoints.

## Helpers

The algorithm exposes the wall rule directly, so you can test a pose without planning:

```java
LeaveZoneAlgorithm leave = new LeaveZoneAlgorithm();
double gap = leave.distanceToNearestWall(config, pose, perimeter);
// Positive while clear, 0 with the edge on the wall, negative if the footprint crosses it.
boolean touching = leave.isTouchingWall(config, pose, perimeter);
// True when the footprint edge is strictly within the perimeter's buffer of any wall.
Waypoint target = leave.leaveTarget(config, pose, perimeter);
// Nearest centre pose that is not touching any wall (same heading); the input pose if already clear.
```

The clear region is `minX + botWidth/2 + buffer` to `maxX − botWidth/2 − buffer` in x, and the same with `botLength` in y — note the axis assignment here (`botWidth` along x) is the opposite of `ParkZone`'s (`botLength` along x). For a square robot the two agree; see [Robot dimensions]({{ '/docs/ftc-auto-park/robot-dimensions/' | relative_url }}).

## Pitfalls

- Leave planning is **not** obstacle avoidance. The algorithm takes a perimeter, not obstacles — it knows nothing about a hive base or flower near the starting wall. Check the intended motion against objects near the wall before following it.
- Test wall, corner, and already-clear starts separately. A corner start moves diagonally, which is the longest leave motion and the most likely to meet an obstacle.
- The leave path is at most two waypoints (start, target). Convert it with `ParkPaths` or the `ftc` helpers; do not expect a smoothed multi-leg route.
