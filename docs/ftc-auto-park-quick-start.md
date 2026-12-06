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

Inspect the first and last waypoints, then plot the segments against the field. An empty route is a planning failure; do not pass it to a follower. For a robot, replace the example dimensions and obstacle set with the configured ones, including whether the preset should treat the midline as an obstacle.
