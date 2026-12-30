---
layout: page
library: ftc-auto-park
topic: target-routing
permalink: /docs/ftc-auto-park/target-routing/
title: Follow targets
description: Drive through a list of places, in straight lines or one smooth curve.
---

Sometimes you want the robot to visit several places in one route — for example, drive over three balls to pick them up. Give the library the list of places. It works out a route that visits them and avoids the obstacles.

This page is for places you already know. If your camera sees balls but you do not know where they are on the field, see [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}) instead.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first. The library builds the path; your Pedro Follower drives it.

## Drive through places you choose

The smallest example. `targets` is your list of places, as Pedro poses. A pose is a place on the field plus which way the robot faces:

{% capture java_code %}
import java.util.Arrays;
import java.util.List;

List<Pose> targets = Arrays.asList(
        new Pose(48.0, 48.0, 0.0),
        new Pose(72.0, 96.0, 0.0),
        new Pose(110.0, 60.0, 0.0));
Path route = park.routePath(targets);
follower.follow(route);
{% endcapture %}
{% capture kotlin_code %}
val targets = listOf(
        Pose(48.0, 48.0, 0.0),
        Pose(72.0, 96.0, 0.0),
        Pose(110.0, 60.0, 0.0))
val route = park.routePath(targets)
follower.follow(route)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The route starts from wherever your robot is now. The library visits the nearest target first, then the nearest one after that, and so on. Each leg between targets avoids obstacles, and the legs join into one path, so the robot brakes once at the end instead of at every target. It does not promise the shortest possible order — nearest first is simple, but sometimes a different order would be shorter.

The heading stored on each target pose is not used for facing. The robot faces its direction of travel. A target already under the robot (within half an inch) counts as visited, with no move.

The other form plans from a start you choose, instead of the current pose:

{% capture java_code %}
Path planned = park.routePath(new Pose(24.0, 24.0, 0.0), targets);
{% endcapture %}
{% capture kotlin_code %}
val planned = park.routePath(Pose(24.0, 24.0, 0.0), targets)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Check which targets were reached

A target might be impossible to reach, for example if it is inside an obstacle. The library skips it and plans the rest of the route without it. It does not stop or crash.

So after planning, check what was skipped:

{% capture java_code %}
import java.util.List;

List<Pose> skipped = park.getLastUnvisitedTargets();
List<Pose> visited = park.getLastVisitedTargets();
if (!skipped.isEmpty()) {
    // Some targets will not be visited. Decide what to do.
}
{% endcapture %}
{% capture kotlin_code %}
val skipped = park.getLastUnvisitedTargets()
val visited = park.getLastVisitedTargets()
if (skipped.isNotEmpty()) {
    // Some targets will not be visited. Decide what to do.
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`getLastVisitedTargets()` gives the targets the route visits, in visit order. `getLastUnvisitedTargets()` gives the ones it will not visit. Before any route call, both are empty.

If **no** target can be reached at all — or your list is empty — `routePath` throws `NoRouteException` instead of returning a path. The visited/unvisited lists above are still recorded, even then, so your error handler can see what was skipped:

{% capture java_code %}
import java.util.List;

try {
    follower.follow(park.routePath(targets));
} catch (NoRouteException noRoute) {
    List<Pose> unreachable = park.getLastUnvisitedTargets();
    // Nothing reachable: stay, or try different targets.
}
{% endcapture %}
{% capture kotlin_code %}
try {
    follower.follow(park.routePath(targets))
} catch (noRoute: NoRouteException) {
    val unreachable = park.getLastUnvisitedTargets()
    // Nothing reachable: stay, or try different targets.
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Look at the route result itself

`routeResult` gives the planner's full result instead of a path. Use it to inspect the route, or to convert it your own way:

{% capture java_code %}
import com.rmsftc.autopark.follow.FollowResult;

FollowResult result = park.routeResult(targets);
FollowResult plannedResult = park.routeResult(new Pose(24.0, 24.0, 0.0), targets);
FollowResult last = park.getLastRoute(); // null before any route call
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.follow.FollowResult

val result: FollowResult = park.routeResult(targets)
val plannedResult: FollowResult = park.routeResult(Pose(24.0, 24.0, 0.0), targets)
val last: FollowResult? = park.getLastRoute() // null before any route call
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Unlike `routePath`, `routeResult` does not throw when nothing is reachable. You get a result with an empty route, and the unvisited list tells you why. `getLastRoute()` gives the most recent result again, or `null` if you have not planned a route yet. In Kotlin, note the `?`: the type can be `null`, so check before using it.

A `FollowResult` holds four lists, all in waypoints (the core place type — see [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }})):

- `getPath()` — the route, in driving order. Empty when nothing is reachable.
- `getVisitedTargets()` — targets the route visits, in visit order. These are your own target objects, converted.
- `getUnvisitedTargets()` — targets no route could reach, in the order they were tried. Never silently dropped.
- `getControlPoints()` — the curve behind a smooth route, explained below. Empty for straight-line routes.

You can also make a `FollowResult` yourself, which you need only when writing your own planner (below):

{% capture java_code %}
FollowResult mine = new FollowResult(routeWaypoints, visitedWaypoints, unvisitedWaypoints);
FollowResult withCurve = new FollowResult(
        routeWaypoints, controlPoints, visitedWaypoints, unvisitedWaypoints);
{% endcapture %}
{% capture kotlin_code %}
val mine = FollowResult(routeWaypoints, visitedWaypoints, unvisitedWaypoints)
val withCurve = FollowResult(
        routeWaypoints, controlPoints, visitedWaypoints, unvisitedWaypoints)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The 3-list form is for straight-line routes (no curve). The 4-list form adds control points. Order matters: path, control points, visited, unvisited.

## The two target planners

Under `park.routePath` is a **follow algorithm**: a planner that follows a list of targets. There are two. The `biobuzz` setup uses the first one.

### `TargetRoutePlanner` — straight lines, nearest first

This is the default. It orders targets nearest-first, then routes each leg with a parking planner, so every leg avoids obstacles:

{% capture java_code %}
import com.rmsftc.autopark.follow.FollowAlgorithm;
import com.rmsftc.autopark.follow.TargetRoutePlanner;

FollowAlgorithm straight = new TargetRoutePlanner(); // legs planned with A*
FollowAlgorithm withDijkstra = new TargetRoutePlanner(new DijkstraParkAlgorithm());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.follow.FollowAlgorithm
import com.rmsftc.autopark.follow.TargetRoutePlanner

val straight: FollowAlgorithm = TargetRoutePlanner() // legs planned with A*
val withDijkstra: FollowAlgorithm = TargetRoutePlanner(DijkstraParkAlgorithm())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The optional argument is the parking planner used for every leg — A* by default. See [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) for A* versus Dijkstra, including the clearance argument.

### `WeaverRoutePlanner` — one smooth curve

Straight lines make the robot slow down at every target. The smooth planner joins the targets with one curve instead. It also chooses the visit order more carefully: for 7 or fewer targets it tries every order and picks the cheapest, counting both distance and turning; for more, it starts nearest-first and improves the order.

{% capture java_code %}
import com.rmsftc.autopark.follow.WeaverRoutePlanner;

FollowAlgorithm smooth = new WeaverRoutePlanner();
FollowAlgorithm tuned = new WeaverRoutePlanner(4.0, 12.0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.follow.WeaverRoutePlanner

val smooth: FollowAlgorithm = WeaverRoutePlanner()
val tuned: FollowAlgorithm = WeaverRoutePlanner(4.0, 12.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The two numbers are:

- **Clearance** (default `4.0` inches): how far from an obstacle edge the robot keeps. Bigger is safer; too big and tight routes stop existing.
- **Intake width** (default `0.0`): your intake's width in inches. With it set, each target except the last is approached to a capture point in front of it, so the intake — not the robot centre — passes over the target. `0` drives the centre dead-on to every target.

Note this planner's clearance means something slightly different from the parking planners': there, clearance is extra room beyond half the robot's diagonal. Here it is room beyond the robot's body edge. The defaults (4.0 here, 1.0 there) are each tuned for their own planner. Do not copy a number from one to the other.

### Use a follow planner directly, without Pedro

Both planners share one method, `follow(robot, start, targets, obstacles)`, in waypoints. This is the smallest example:

{% capture java_code %}
import com.rmsftc.autopark.sample.BiobuzzField;
import com.rmsftc.autopark.util.Waypoint;
import java.util.Arrays;
import java.util.List;

List<Waypoint> targetWaypoints = Arrays.asList(
        new Waypoint(48.0, 48.0, 0.0), new Waypoint(110.0, 60.0, 0.0));
FollowResult smoothResult = new WeaverRoutePlanner().follow(
        robot, new Waypoint(24.0, 24.0, 0.0), targetWaypoints,
        BiobuzzField.allObstacles(true)); // true = autonomous, include the middle line
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.sample.BiobuzzField
import com.rmsftc.autopark.util.Waypoint

val targetWaypoints = listOf(
        Waypoint(48.0, 48.0, 0.0), Waypoint(110.0, 60.0, 0.0))
val smoothResult = WeaverRoutePlanner().follow(
        robot, Waypoint(24.0, 24.0, 0.0), targetWaypoints,
        BiobuzzField.allObstacles(true)) // true = autonomous, include the middle line
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`FollowAlgorithm` is an **interface**: a promise that a planner has this `follow` method. Every implementation must keep the same contract:

- The route visits every reachable target and never goes through an obstacle. In autonomous, pass `BiobuzzField.allObstacles(true)` so the route stays on your side of the middle line. In teleop, `allObstacles(false)` allows crossing.
- A target no route can reach appears in `getUnvisitedTargets()`. It is never silently dropped and never breaks the rest of the route.
- The result is never `null`. No reachable targets means a result with an empty path.
- The route is kept inside the field walls for you. Do not add wall obstacles. A target closer to a wall than half your robot is visited at the closest place the centre can reach.

To make `park.routePath` use the smooth planner instead of straight lines, pass it in the full `AutoPark` setup — see [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}). The middle-line warning there applies to target routes too: the simple `biobuzz` setup does not include the middle line, so a route could cross to the other side in autonomous.

### Turn a result into a Pedro path: `FollowPedroPath`

{% capture java_code %}
import com.rmsftc.autopark.ftc.FollowPedroPath;

Path smoothPath = FollowPedroPath.toPath(smoothResult);
follower.follow(smoothPath);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.FollowPedroPath

val smoothPath = FollowPedroPath.toPath(smoothResult)
follower.follow(smoothPath)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`FollowPedroPath.toPath(result)` handles both planners. If the result has control points (smooth planner), it rebuilds the exact curve the planner computed. **Control points** are the hidden points that define a curve's shape: every third one is a place the route passes through (the start, then one per visited target), and the ones between bend the curve. Their headings are `NaN` ("not a number") because they are positions only — do not drive to them as poses. If there are no control points (straight-line planner), it joins the route places with straight legs. Either way: one path, facing the direction of travel, braking once at the end.

It throws `NoRouteException` when the result holds nothing to follow — no targets, or none reachable. Check `result.getPath().isEmpty()` first if you would rather not catch.

There is no version that takes a plain pose list, on purpose: that is `ParkPaths.toPedroPath(poses)`, on [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

## Write your own follow planner

Because `FollowAlgorithm` is an interface with one method, you can supply your own. The smallest example visits targets in the order given, in straight lines, ignoring obstacles:

{% capture java_code %}
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

FollowAlgorithm inOrder = (config, start, targetsToVisit, obstacles) -> {
    List<Waypoint> path = new ArrayList<>();
    path.add(start);
    path.addAll(targetsToVisit);
    return new FollowResult(path, targetsToVisit,
            Collections.<Waypoint>emptyList());
};
{% endcapture %}
{% capture kotlin_code %}
val inOrder = FollowAlgorithm { config, start, targetsToVisit, obstacles ->
    val path = mutableListOf(start)
    path.addAll(targetsToVisit)
    FollowResult(path, targetsToVisit, emptyList())
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A real planner must keep the contract above — avoid obstacles, report unvisited targets, never return `null`. The example does not avoid obstacles, so do not drive it near a hive base.

Next, check your [field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}) settings, because every route depends on them. For balls your camera sees, see [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}).
