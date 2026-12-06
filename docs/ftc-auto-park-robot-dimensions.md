---
layout: page
library: ftc-auto-park
topic: robot-dimensions
permalink: /docs/ftc-auto-park/robot-dimensions/
title: Robot dimensions
description: Measure the footprint used for route clearance.
---

`RobotConfig` (`com.rmsftc.autopark.util.RobotConfig`) carries the robot footprint every planner uses: width and length in inches, both defaulting to 18.

```java
RobotConfig robot = new RobotConfig();
robot.setBotWidth(17.0);
robot.setBotLength(17.0);
```

Measure your robot instead of relying on the defaults. Each setter can be called **only once** per `RobotConfig` instance — a second call throws `IllegalStateException` ("FinalVar can only be set once"). Build a fresh `RobotConfig` when the dimensions change; do not reuse one across different footprints.

## How the dimensions are used

- **Park algorithms** ([A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}), [Dijkstra]({{ '/docs/ftc-auto-park/dijkstra/' | relative_url }})): obstacles are inflated by half the footprint's diagonal — `hypot(botLength, botWidth) / 2` — plus a clearance margin (1.0 in by default, settable per algorithm constructor). A 17×17 in robot therefore keeps about 13 in of clearance around every obstacle.
- **Leave algorithm**: the footprint is treated as an axis-aligned rectangle against the field walls, using half-width and half-length per axis. See [Leaving a wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).
- **Loading zones**: the body extent along the inward direction decides how far the target centre sits inside the zone. See [Loading-zone targets]({{ '/docs/ftc-auto-park/loading-zones/' | relative_url }}).
- **Follow planners**: routes are clamped inside `[margin, 141.5 − margin]`, where `margin` is half the robot's largest side (9.0 in for the default 18×18 config).

## Pitfalls

- The footprint is a fixed axis-aligned rectangle. It does not account for a mechanism extending into the route, for the robot rotating during a move, or for localization and follower error — leave real margin for those.
- `ParkZone` measures `botLength` along x and `botWidth` along y, while `LeaveZoneAlgorithm` measures `botWidth` along x and `botLength` along y. The two agree for a square robot; for a non-square robot, check which dimension each planner applies to each axis before trusting a tight fit.
- Test with the footprint you expect during the move. A park route planned for a 17-inch robot is not valid for the same robot with its intake deployed.
