---
layout: page
library: ftc-auto-park
topic: quick-start
permalink: /docs/ftc-auto-park/quick-start/
title: Plan a first route
description: Verify a BIOBUZZ parking route on the JVM before using a follower.
---

Run this inside a method or test in the source project's `core` module. It uses illustrative robot dimensions and field coordinates, not a match setup.

```java
import com.rmsftc.autopark.algorithms.AStarParkAlgorithm;
import com.rmsftc.autopark.sample.BiobuzzField;
import com.rmsftc.autopark.util.PathResult;
import com.rmsftc.autopark.util.RobotConfig;
import com.rmsftc.autopark.util.Waypoint;

// Inside a test method:
RobotConfig robot = new RobotConfig();
robot.setBotWidth(17.0);
robot.setBotLength(17.0);
Waypoint start = new Waypoint(24.0, 72.0, 0.0);
Waypoint goal = new Waypoint(120.0, 72.0, 0.0);
PathResult result = new AStarParkAlgorithm()
        .calculatePathToPark(robot, start, goal, BiobuzzField.obstacles());

for (Waypoint waypoint : result.getPath()) {
    System.out.println(waypoint);
}
```

Inspect the first and last waypoints, then plot the segments against the field. An empty route is a planning failure; do not pass it to a follower. For a robot, replace the example dimensions and obstacle set with the configured ones, including whether the preset should treat the midline as an obstacle — in autonomous use `BiobuzzField.allObstacles(true)` instead of `obstacles()`.

## The same route as a Pedro path

The `ftc` module's static helpers do the same plan and convert it in one call. Pass the resulting path to your own `Follower`; constructing that follower remains your responsibility.

```java
import com.pedropathing.math.Pose;
import com.pedropathing.paths.Path;
import com.rmsftc.autopark.ftc.BiobuzzPark;
import com.rmsftc.autopark.util.RobotConfig;

// A* park path on the BIOBUZZ field, as a single Pedro path.
Path toPark = BiobuzzPark.parkPath(robot, new Pose(24.0, 72.0, 0.0),
        new Pose(120.0, 72.0, 0.0));
follower.follow(toPark);
// Park completion check: follower.atParametricEnd()
```

`BiobuzzPark.parkPath` throws `NoRouteException` when there is no route. The Dijkstra variant is the same call with a fourth argument, `new DijkstraParkAlgorithm()`.

## The facade version

`AutoPark` (unreleased on `main`) holds the config, algorithms, obstacles, and a pose supplier, so repeated calls do not repeat the setup:

```java
import com.rmsftc.autopark.ftc.AutoPark;

AutoPark park = AutoPark.biobuzz(() -> currentPose, robot); // currentPose from your localizer
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0)); // from the current pose
Path leave = park.leavePath();
```

`AutoPark.biobuzz` is the BIOBUZZ preset: A* park, LeaveZone leave, `TargetRoutePlanner` follow, on the 141.5×141.5 field with its 3 in perimeter and hive/flower obstacles — without the midline, so pass `BiobuzzField.allObstacles(true)` via the full constructor if an autonomous route must stay on one side. See the [AutoPark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}) for the full method list.
