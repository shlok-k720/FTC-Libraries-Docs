---
layout: page
library: ftc-auto-park
topic: api-reference
permalink: /docs/ftc-auto-park/api-reference/
title: API reference
description: Every public type and method in FtcAutoPark v0.3.2, with a link to its explanation.
---

This page lists **every** public type in FtcAutoPark `v0.3.2` — 30 types, 168 public methods, fields, and constructors — so you can check whether something exists and find where it is explained. It is a list, not a lesson: read the linked page for what each thing does, with examples.

How to read the list:

- Types are grouped by package. A **package** is the folder-like name in the `import` line, for example `com.rmsftc.autopark.util`.
- The `:core` packages (`algorithms`, `follow`, `leave`, `logging`, `sample`, `util`) plan routes in waypoints and need no Pedro Pathing. The `ftc` package converts routes to Pedro poses and paths. The library builds Pedro paths; it never drives them — your Follower drives.
- Signatures are shortened: package names are removed, so `Waypoint` means `com.rmsftc.autopark.util.Waypoint` and `Pose` means Pedro's `com.pedropathing.math.Pose`. Headings are radians, places and sizes are inches, unless a page says otherwise.
- `FinalVar` is listed because it is public in the released file, but it is an internal helper — do not use it. `PathfinderSupport` and `FieldClamp` are not public at all and cannot be called from your code; both are explained as internal helpers on [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).


## Package `com.rmsftc.autopark.algorithms`

### `AStarParkAlgorithm`

Explained on [parking algorithms]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}).

- `AStarParkAlgorithm()`
- `AStarParkAlgorithm(double)`
- `PathResult calculatePathToPark(RobotConfig, Waypoint, Waypoint, Obstacle[])`
- `List<Waypoint> findPath(Waypoint, Waypoint, Geometry)`

### `DijkstraParkAlgorithm`

Explained on [parking algorithms]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}).

- `DijkstraParkAlgorithm()`
- `DijkstraParkAlgorithm(double)`
- `PathResult calculatePathToPark(RobotConfig, Waypoint, Waypoint, Obstacle[])`
- `List<Waypoint> findPath(Waypoint, Waypoint, Geometry)`

### `ParkAlgorithm`

Explained on [parking algorithms]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}).

- `abstract PathResult calculatePathToPark(RobotConfig, Waypoint, Waypoint, Obstacle[])`


## Package `com.rmsftc.autopark.follow`

### `BallDetection`

Explained on [ball intake]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

- `double confidencePercent`
- `double targetAreaPercent`
- `double targetXDegrees`
- `double targetYDegrees`
- `String label`
- `BallDetection(double, double, double, double)`
- `BallDetection(double, double, double, double, String)`
- `boolean equals(Object)`
- `int hashCode()`
- `String toString()`

### `FollowAlgorithm`

Explained on [target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

- `abstract FollowResult follow(RobotConfig, Waypoint, List<Waypoint>, Obstacle[])`

### `FollowResult`

Explained on [target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

- `FollowResult(List<Waypoint>, List<Waypoint>, List<Waypoint>, List<Waypoint>)`
- `FollowResult(List<Waypoint>, List<Waypoint>, List<Waypoint>)`
- `List<Waypoint> getPath()`
- `List<Waypoint> getControlPoints()`
- `List<Waypoint> getVisitedTargets()`
- `List<Waypoint> getUnvisitedTargets()`

### `IntakeBallPath.CameraMount`

Explained on [ball intake]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

- `double lensHeightInches`
- `double pitchDownDegrees`
- `double lensForwardInches`
- `double lensLateralInches`
- `CameraMount(double, double, double, double)`

### `IntakeBallPath.Tunables`

Explained on [ball intake]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

- `double areaDistanceScale`
- `double minConfidence`
- `double minTargetArea`
- `double minForwardDistanceInches`
- `double maxForwardDistanceInches`
- `double maxLateralOffsetInches`
- `double mergeDistanceInches`
- `double adaptiveHandleFraction`
- `double curveThroughMaxTurnRadians`
- `double curveThroughMaxSpacingRatio`
- `double scoreConfidenceWeight`
- `double scoreAreaWeight`
- `double scoreLateralWeight`
- `double scoreTurnWeight`
- `double scoreGapWeight`
- `double ballRadiusInches`
- `double intakeOffsetInches`
- `double fieldMarginInches`
- `Set<String> acceptLabels`
- `Tunables()`

### `IntakeBallPath`

Explained on [ball intake]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

- `PathResult generateIntakePath(Waypoint, List<BallDetection>, IntakeBallPath$CameraMount, int, IntakeBallPath$Tunables)`
- `PathResult generateIntakePath(Waypoint, List<BallDetection>, IntakeBallPath$CameraMount, int, IntakeBallPath$Tunables, Obstacle[])`

### `TargetRoutePlanner`

Explained on [target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

- `TargetRoutePlanner()`
- `TargetRoutePlanner(ParkAlgorithm)`
- `FollowResult follow(RobotConfig, Waypoint, List<Waypoint>, Obstacle[])`

### `WeaverRoutePlanner`

Explained on [target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

- `WeaverRoutePlanner()`
- `WeaverRoutePlanner(double, double)`
- `FollowResult follow(RobotConfig, Waypoint, List<Waypoint>, Obstacle[])`


## Package `com.rmsftc.autopark.leave`

### `FieldPerimeter`

Explained on [leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).

- `FieldPerimeter(double, double, double, double, double)`
- `double getMinX()`
- `double getMinY()`
- `double getMaxX()`
- `double getMaxY()`
- `double getBufferIn()`
- `FieldPerimeter(double, double)`
- `double getWidth()`
- `double getHeight()`


## Package `com.rmsftc.autopark.leave.algorithms`

### `LeaveAlgorithm`

Explained on [leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).

- `abstract PathResult calculatePathToLeave(RobotConfig, Waypoint, FieldPerimeter)`

### `LeaveZoneAlgorithm`

Explained on [leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).

- `LeaveZoneAlgorithm()`
- `PathResult calculatePathToLeave(RobotConfig, Waypoint, FieldPerimeter)`
- `double distanceToNearestWall(RobotConfig, Waypoint, FieldPerimeter)`
- `boolean isTouchingWall(RobotConfig, Waypoint, FieldPerimeter)`
- `Waypoint leaveTarget(RobotConfig, Waypoint, FieldPerimeter)`


## Package `com.rmsftc.autopark.logging`

### `AutoParkLogType`

Explained on [logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}).

- `AutoParkLogType AUTOPARK`
- `AutoParkLogType[] values()`
- `AutoParkLogType valueOf(String)`
- `String label()`


## Package `com.rmsftc.autopark.sample`

### `BiobuzzField`

Explained on [biobuzz field]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

- `double FIELD_SIZE_INCHES`
- `double MIDLINE_X_INCHES`
- `FieldPerimeter perimeter(double)`
- `FieldPerimeter perimeter()`
- `Obstacle[] obstacles()`
- `Obstacle midline()`
- `ParkZone redLoadingZone()`
- `ParkZone blueLoadingZone()`
- `Obstacle[] allObstacles(boolean)`


## Package `com.rmsftc.autopark.util`

### `FinalVar`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `FinalVar(double)`
- `double getValue()`
- `void set(double)`

### `Obstacle`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `Obstacle(Geometry)`
- `Geometry geometry()`
- `Obstacle rect(double, double, double, double)`
- `Obstacle circle(double, double, double)`
- `Obstacle polygon(Coordinate...)`

### `ParkZone`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `double FIELD_SIZE_INCHES`
- `double minX`
- `double minY`
- `double maxX`
- `double maxY`
- `ParkZone(double, double, double, double)`
- `double centroidX()`
- `double centroidY()`
- `boolean overlapsRobot(RobotConfig, Waypoint)`
- `Waypoint parkTarget(RobotConfig, Waypoint, double)`
- `Waypoint parkTarget(RobotConfig, Waypoint, double, double)`

### `PathResult`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `abstract List<Waypoint> getPath()`

### `RobotConfig`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `RobotConfig()`
- `void setBotWidth(double)`
- `void setBotLength(double)`
- `double getBotWidth()`
- `double getBotLength()`

### `SimplePathResult`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `SimplePathResult(List<Waypoint>)`
- `SimplePathResult empty()`
- `SimplePathResult of(List<Waypoint>)`
- `List<Waypoint> getPath()`

### `Waypoint`

Explained on [core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

- `double x`
- `double y`
- `double heading`
- `Waypoint(double, double, double)`
- `double[] asArray()`
- `List<Double> asList()`
- `String toString()`


## Package `com.rmsftc.autopark.ftc`

### `AutoPark`

Explained on [autopark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

- `ParkAlgorithm parkAlgorithm`
- `LeaveAlgorithm leaveAlgorithm`
- `FollowAlgorithm followAlgorithm`
- `FieldPerimeter fieldPerimeter`
- `Obstacle[] obstacles`
- `RobotConfig robotConfig`
- `Supplier<Pose> localizer`
- `AutoPark(Supplier<Pose>, ParkAlgorithm, LeaveAlgorithm, FollowAlgorithm, FieldPerimeter, Obstacle[], RobotConfig)`
- `AutoPark biobuzz(Supplier<Pose>, RobotConfig)`
- `Path parkPath(Pose)`
- `Path parkPath(Pose, ParkAlgorithm)`
- `Path parkPath(Pose, Pose)`
- `Path parkPath(Pose, Pose, ParkAlgorithm)`
- `List<Pose> parkPoses(Pose)`
- `List<Pose> parkPoses(Pose, Pose, ParkAlgorithm)`
- `Pose parkTarget(ParkZone, double)`
- `Pose parkTarget(Pose, ParkZone, double)`
- `Path parkPathToZone(ParkZone, double)`
- `Path parkPathToZone(ParkZone, double, ParkAlgorithm)`
- `Path leavePath()`
- `Path leavePath(Pose)`
- `List<Pose> leavePoses()`
- `List<Pose> leavePoses(Pose)`
- `Path routePath(List<Pose>)`
- `Path routePath(Pose, List<Pose>)`
- `FollowResult routeResult(List<Pose>)`
- `FollowResult routeResult(Pose, List<Pose>)`
- `List<Pose> getLastVisitedTargets()`
- `List<Pose> getLastUnvisitedTargets()`
- `FollowResult getLastRoute()`
- `Path intakePath(List<Pose>)`
- `Path intakePath(List<Pose>, IntakeBallPath$Tunables)`

### `BiobuzzPark`

Explained on [autopark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

- `Path parkPath(RobotConfig, Pose, Pose)`
- `Path parkPath(RobotConfig, Pose, Pose, ParkAlgorithm)`
- `Path leavePath(RobotConfig, Pose)`

### `FollowPedroPath`

Explained on [target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

- `Path toPath(FollowResult)`

### `IntakeBallPedroPath`

Explained on [ball intake]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

- `Path toPedroPath(List<Pose>)`
- `Path toPedroPath(List<Pose>, IntakeBallPath$Tunables)`

### `NoRouteException`

Explained on [autopark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

- `NoRouteException(String)`

### `ParkPaths`

Explained on [autopark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

- `Path toPedroPath(List<Pose>)`
- `Path toPedroPath(List<Pose>, Interpolator)`

### `PoseConversions`

Explained on [autopark facade]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

- `Pose toPedro(Waypoint)`
- `Waypoint toWaypoint(Pose)`
- `List<Pose> toPedro(List<Waypoint>)`
- `List<Waypoint> toWaypoints(List<Pose>)`

Next, start from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) if you have not planned a route yet, or [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}) if a route is not behaving.
