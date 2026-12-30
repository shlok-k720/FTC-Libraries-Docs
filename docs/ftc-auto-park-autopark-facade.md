---
layout: page
library: ftc-auto-park
topic: autopark-facade
permalink: /docs/ftc-auto-park/autopark-facade/
title: Use with Pedro Pathing
description: Get a path from FtcAutoPark and drive it with your Pedro Follower.
---

Pedro Pathing is a separate library that drives your robot. FtcAutoPark only finds the route. This page shows how the two fit together, and covers every method of the main entry point, `AutoPark`.

You need Pedro Pathing already set up on your robot, with a Follower. The Follower is the part of Pedro that drives the robot along a path. FtcAutoPark does not create it for you, and it never drives the robot itself. There is no `follow()`, `update()`, `isFinished()`, or `stop()` in this library.

`AutoPark` is part of version `v0.3.2`, released December 22, 2026. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) to add it to your project.

Every place on this page is a Pedro **pose**: `x` and `y` in inches from the field corner, heading in radians. Every result is a Pedro **path**, a list of poses, or a target list. The core library's waypoint type never crosses this page's surface, except inside a `FollowResult` — see [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

## Step 1: Set up the planner

The smallest setup:

{% capture java_code %}
AutoPark park = AutoPark.biobuzz(() -> currentPose, robot);
{% endcapture %}
{% capture kotlin_code %}
val park = AutoPark.biobuzz({ currentPose }, robot)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`currentPose` is where your robot is now, from your Pedro setup. The small function part (`() -> currentPose` in Java, `{ currentPose }` in Kotlin) is a **supplier**: a function the library calls whenever it needs the current pose, so it always gets the newest position, not the position from setup time. This supplier is called the **localizer** — the thing that knows where the robot is. In a real OpMode it usually reads your Pedro Follower's pose.

`robot` is your robot's size, from [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}). `biobuzz` means the planner is set up for the BIOBUZZ field: A* parking, the leave planner, straight-line target routing, the 141.5-inch field with its 3-inch wall buffer, and the hive bases and flowers as obstacles.

### Warning: routes can cross the middle line

The `biobuzz` setup does not include the field's middle line as an obstacle. In autonomous, a route could cross to the other alliance's side. If your routes must stay on your side, use the full setup below and pass `BiobuzzField.allObstacles(true)` — the `true` means "include the middle line, because this is autonomous."

### The full setup

The full constructor takes every piece separately. Use it to change a planner, include the middle line, use a custom field, or supply your own planner:

{% capture java_code %}
import com.rmsftc.autopark.algorithms.AStarParkAlgorithm;
import com.rmsftc.autopark.follow.TargetRoutePlanner;
import com.rmsftc.autopark.leave.algorithms.LeaveZoneAlgorithm;
import com.rmsftc.autopark.sample.BiobuzzField;

AutoPark park = new AutoPark(
        () -> currentPose,                 // localizer: where the robot is now
        new AStarParkAlgorithm(),          // parking planner
        new LeaveZoneAlgorithm(),          // leave planner
        new TargetRoutePlanner(),          // target planner
        BiobuzzField.perimeter(),          // field rectangle + wall buffer
        BiobuzzField.allObstacles(true),   // obstacles, middle line included
        robot);                            // robot size
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.algorithms.AStarParkAlgorithm
import com.rmsftc.autopark.follow.TargetRoutePlanner
import com.rmsftc.autopark.leave.algorithms.LeaveZoneAlgorithm
import com.rmsftc.autopark.sample.BiobuzzField

val park = AutoPark(
        { currentPose },                   // localizer: where the robot is now
        AStarParkAlgorithm(),              // parking planner
        LeaveZoneAlgorithm(),              // leave planner
        TargetRoutePlanner(),              // target planner
        BiobuzzField.perimeter(),          // field rectangle + wall buffer
        BiobuzzField.allObstacles(true),   // obstacles, middle line included
        robot)                             // robot size
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This example is the `biobuzz` setup with the middle line added. Change one piece at a time from here: `new DijkstraParkAlgorithm()` for the older parking planner, `new WeaverRoutePlanner()` for smooth target routes, your own obstacles for a custom field. Each planner is explained on its own page: [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}), [Leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}), [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

### What you can read and change afterwards

The setup pieces are fields on the planner:

{% capture java_code %}
import com.rmsftc.autopark.algorithms.ParkAlgorithm;
import com.rmsftc.autopark.follow.FollowAlgorithm;
import com.rmsftc.autopark.leave.algorithms.LeaveAlgorithm;

// Read-only: set at setup, cannot be swapped. Make a new AutoPark to change them.
ParkAlgorithm parking = park.parkAlgorithm;
LeaveAlgorithm leaving = park.leaveAlgorithm;
FollowAlgorithm following = park.followAlgorithm;

// Changeable: assign a new value and later calls use it.
park.obstacles = BiobuzzField.allObstacles(false); // teleop: middle line off
park.fieldPerimeter = BiobuzzField.perimeter(5.0); // leave ends farther from walls
park.robotConfig = robot;                          // a different robot size
park.localizer = () -> currentPose;                // a different position supplier
{% endcapture %}
{% capture kotlin_code %}
import java.util.function.Supplier

// Read-only: set at setup, cannot be swapped. Make a new AutoPark to change them.
val parking = park.parkAlgorithm
val leaving = park.leaveAlgorithm
val following = park.followAlgorithm

// Changeable: assign a new value and later calls use it.
park.obstacles = BiobuzzField.allObstacles(false) // teleop: middle line off
park.fieldPerimeter = BiobuzzField.perimeter(5.0) // leave ends farther from walls
park.robotConfig = robot                          // a different robot size
park.localizer = Supplier { currentPose }         // a different position supplier
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The three planners (`parkAlgorithm`, `leaveAlgorithm`, `followAlgorithm`) are fixed at setup. The field, obstacles, robot size, and localizer (`fieldPerimeter`, `obstacles`, `robotConfig`, `localizer`) can be swapped between calls. A common use: one planner for the whole match, with `park.obstacles` switched from `allObstacles(true)` in autonomous to `allObstacles(false)` in teleop.

## Step 2: Ask for a path

A path is a route in the form Pedro understands. Ask for the one you need:

{% capture java_code %}
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0)); // park at this spot
Path leave = park.leavePath();                           // leave the starting wall
Path route = park.routePath(targets);                    // drive through these places
{% endcapture %}
{% capture kotlin_code %}
val toPark = park.parkPath(Pose(120.0, 72.0, 0.0)) // park at this spot
val leave = park.leavePath()                       // leave the starting wall
val route = park.routePath(targets)                // drive through these places
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Each route starts from wherever your robot is now. Every method, grouped by job:

| Job | Methods | Explained on |
|---|---|---|
| Park at a spot | `parkPath(end)`, `parkPath(end, planner)`, `parkPath(start, end)`, `parkPath(start, end, planner)`, `parkPoses(end)`, `parkPoses(start, end, planner)` | [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) |
| Park in a zone | `parkPathToZone(zone, innerVal)`, `parkPathToZone(zone, innerVal, planner)`, `parkTarget(zone, innerVal)`, `parkTarget(start, zone, innerVal)` | [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) |
| Leave the wall | `leavePath()`, `leavePath(start)`, `leavePoses()`, `leavePoses(start)` | [Leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}) |
| Drive through targets | `routePath(targets)`, `routePath(start, targets)`, `routeResult(targets)`, `routeResult(start, targets)`, `getLastVisitedTargets()`, `getLastUnvisitedTargets()`, `getLastRoute()` | [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) |
| Ball intake path | `intakePath(poses)`, `intakePath(poses, tunables)` | [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}) |

Forms with no start read the current pose from the localizer, once. Forms with a start never ask. The `...Poses` and `routeResult` forms give you the route to inspect before driving; the `...Path` forms give a ready-to-drive Pedro path.

## Step 3: Drive it

{% capture java_code %}
follower.follow(toPark);
{% endcapture %}
{% capture kotlin_code %}
follower.follow(toPark)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Keep running your Follower in your loop the way you already do with Pedro. The robot faces the way it is travelling. To check whether it has arrived:

{% capture java_code %}
boolean arrived = follower.atParametricEnd();
{% endcapture %}
{% capture kotlin_code %}
val arrived = follower.atParametricEnd()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

It returns `true` at the end of the path. Each path is one segment, so the robot brakes once, at the end — not at every turn or target.

## If there is no route: `NoRouteException`

If no route exists, the path methods throw an error called `NoRouteException` instead of returning a path. Be ready for it, so your autonomous does not crash:

{% capture java_code %}
import com.rmsftc.autopark.ftc.NoRouteException;

try {
    follower.follow(park.parkPath(new Pose(120.0, 72.0, 0.0)));
} catch (NoRouteException noRoute) {
    System.out.println(noRoute.getMessage()); // why, in words
    // Stay where you are, or try a different spot.
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.NoRouteException

try {
    follower.follow(park.parkPath(Pose(120.0, 72.0, 0.0)))
} catch (noRoute: NoRouteException) {
    println(noRoute.message) // why, in words
    // Stay where you are, or try a different spot.
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

When it is thrown:

- Parking: no route to the spot, or the robot already overlaps the loading zone.
- Leaving: the robot is already clear of every wall. Nothing to do.
- Target routes: no target is reachable, or the list is empty. Check `park.getLastUnvisitedTargets()` in the handler — it is recorded even when the error is thrown.
- Ball intake conversion: fewer than 2 poses. Check the route is not empty first.

The usual cause is a target inside an obstacle or too close to one. See [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}). Turning on [Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}) shows the same reason as a warning.

`NoRouteException` is a kind of `IllegalStateException`, so catching that broader type also works. You can also throw it yourself with `new NoRouteException("message")` if your own code needs the same signal. Most teams only catch it.

## One-call helpers: `BiobuzzPark`

If you do not want to set up a planner, `BiobuzzPark` parks and leaves on the BIOBUZZ field in single calls. You pass the robot size and the poses every time:

{% capture java_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark;

Path quickPark = BiobuzzPark.parkPath(robot,
        new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0));
Path quickParkDijkstra = BiobuzzPark.parkPath(robot,
        new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0),
        new DijkstraParkAlgorithm());
Path quickLeave = BiobuzzPark.leavePath(robot, new Pose(9.0, 72.0, 0.0));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark

val quickPark = BiobuzzPark.parkPath(robot,
        Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0))
val quickParkDijkstra = BiobuzzPark.parkPath(robot,
        Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0),
        DijkstraParkAlgorithm())
val quickLeave = BiobuzzPark.leavePath(robot, Pose(9.0, 72.0, 0.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

These use A* by default, the hive bases and flowers (not the middle line), and the 3-inch wall buffer for leaving. They throw `NoRouteException` the same way. For current-pose starts, zones, or target routes, set up `AutoPark` once instead.

## Converting places by hand: `PoseConversions`

You rarely need this. The planner already speaks in Pedro poses. But core planners — and the camera route from [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}) — give you places in the library's own form, called waypoints. Convert them like this:

{% capture java_code %}
import com.rmsftc.autopark.ftc.PoseConversions;
import com.rmsftc.autopark.util.Waypoint;
import java.util.List;

Pose pose = PoseConversions.toPedro(waypoint);
Waypoint waypointAgain = PoseConversions.toWaypoint(pose);
List<Pose> poses = PoseConversions.toPedro(waypoints);
List<Waypoint> waypointsAgain = PoseConversions.toWaypoints(poses);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.PoseConversions
import com.rmsftc.autopark.util.Waypoint

val pose = PoseConversions.toPedro(waypoint)
val waypointAgain: Waypoint = PoseConversions.toWaypoint(pose)
val poses = PoseConversions.toPedro(waypoints)
val waypointsAgain = PoseConversions.toWaypoints(poses)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Four forms: one waypoint to one pose (`toPedro`), one pose to one waypoint (`toWaypoint`), and the same for whole lists (`toPedro` on a list, `toWaypoints` on a list). List order is kept.

The numbers do not change. A waypoint and a pose hold the same inches and the same heading, in radians on both sides. Converting does not fix a wrong measurement — if a route looks mirrored or turned, the numbers going in were wrong.

## Build a path from your own pose list: `ParkPaths`

If you have a list of poses — from `parkPoses`, from a conversion, or your own — `ParkPaths` joins them into one Pedro path with straight legs:

{% capture java_code %}
import com.rmsftc.autopark.ftc.ParkPaths;

Path straight = ParkPaths.toPedroPath(poses);
follower.follow(straight);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.ParkPaths

val straight = ParkPaths.toPedroPath(poses)
follower.follow(straight)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The robot faces its direction of travel, and the whole list is one segment, so it brakes once at the end instead of at every corner. This is the right shape for parking and transit. It is the wrong shape for collecting balls — straight legs cut corners — so ball routes use `IntakeBallPedroPath` instead, on [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

The longer form takes a heading rule, called an **interpolator**: the rule that decides which way the robot faces at each point along the path. For example, blend smoothly from the start heading to the end heading instead of facing travel direction:

{% capture java_code %}
import com.pedropathing.paths.interpolator.Interpolator;

Path blended = ParkPaths.toPedroPath(poses, Interpolator.linear(0.0, Math.PI / 2));
Path facingEast = ParkPaths.toPedroPath(poses, Interpolator.constant(0.0));
{% endcapture %}
{% capture kotlin_code %}
import com.pedropathing.paths.interpolator.Interpolator

val blended = ParkPaths.toPedroPath(poses, Interpolator.linear(0.0, Math.PI / 2))
val facingEast = ParkPaths.toPedroPath(poses, Interpolator.constant(0.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`Interpolator.linear(startHeading, endHeading)` turns the robot gradually from one heading to the other, in radians. `Interpolator.constant(heading)` holds one heading the whole way. Pedro has more heading rules; any of them can be passed here. The short form is the same call with Pedro's travel-direction rule, `Interpolator.tangent`.

Both forms throw an error if the list has fewer than 2 poses. A path needs a start and an end.

Two related converters, covered where they belong: `FollowPedroPath.toPath(result)` turns a target-route result (straight or smooth) into a path, on [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}); `IntakeBallPedroPath.toPedroPath(poses)` builds the smooth ball-collection path, on [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).

Next, learn how to [turn logging on]({{ '/docs/ftc-auto-park/logging/' | relative_url }}) so the planner can tell you why a route came back empty.
