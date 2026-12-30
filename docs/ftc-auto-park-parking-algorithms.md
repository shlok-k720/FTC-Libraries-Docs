---
layout: page
library: ftc-auto-park
topic: parking-algorithms
permalink: /docs/ftc-auto-park/parking-algorithms/
title: Parking
description: Plan a route to a parking spot, or into the loading zone.
---

Parking means driving to a spot at the end of autonomous and stopping there. You give the library the spot. It finds a route around the hive bases and flowers.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first. The library builds the path; your Pedro Follower drives it.

## Park at a spot you choose

The smallest example:

{% capture java_code %}
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0));
follower.follow(toPark);
{% endcapture %}
{% capture kotlin_code %}
val toPark = park.parkPath(Pose(120.0, 72.0, 0.0))
follower.follow(toPark)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The numbers are the parking spot, in inches, plus which way the robot should face at the end, in radians. The route starts from wherever your robot is now. You do not pass the start.

The library keeps your robot away from obstacles. It treats each obstacle as bigger than it really is — bigger by about half your robot's diagonal, plus 1 inch of clearance — so the robot's body does not clip anything on the way past. **Clearance** is extra room beyond the robot itself. Pass obstacles at their real size; the growing is done for you.

### The other `parkPath` forms

There are four forms. They differ only in where the start comes from and which planner runs:

{% capture java_code %}
// From where the robot is now (the example above):
Path a = park.parkPath(new Pose(120.0, 72.0, 0.0));

// From where the robot is now, with a planner you choose:
Path b = park.parkPath(new Pose(120.0, 72.0, 0.0), new DijkstraParkAlgorithm());

// From a start you choose (for example, planning ahead of time):
Path c = park.parkPath(new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0));

// From a start you choose, with a planner you choose:
Path d = park.parkPath(new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0),
        new AStarParkAlgorithm());
{% endcapture %}
{% capture kotlin_code %}
// From where the robot is now (the example above):
val a = park.parkPath(Pose(120.0, 72.0, 0.0))

// From where the robot is now, with a planner you choose:
val b = park.parkPath(Pose(120.0, 72.0, 0.0), DijkstraParkAlgorithm())

// From a start you choose (for example, planning ahead of time):
val c = park.parkPath(Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0))

// From a start you choose, with a planner you choose:
val d = park.parkPath(Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0),
        AStarParkAlgorithm())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Forms with no start ask your localizer — the position supplier you passed at setup — for the current pose, once, at the moment you call. Forms with a start never ask. Use a start you choose when you plan before the robot gets there, or in tests.

The heading on the path follows the direction of travel. The end heading you pass in the parking pose is the heading of the final place; the robot faces its travel direction along the way. If you need a different heading rule, build the path yourself from poses — see `ParkPaths` on [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

### Look at the route before driving it

`parkPoses` gives the same route as a list of poses instead of a path. Use it to check a route on paper, print it, or build your own path from it:

{% capture java_code %}
import java.util.List;

List<Pose> places = park.parkPoses(new Pose(120.0, 72.0, 0.0));
List<Pose> planned = park.parkPoses(
        new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0), new AStarParkAlgorithm());
{% endcapture %}
{% capture kotlin_code %}
val places = park.parkPoses(Pose(120.0, 72.0, 0.0))
val planned = park.parkPoses(
        Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0), AStarParkAlgorithm())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first place is the start, the last is your parking spot, and the ones between are the turns around obstacles. Intermediate headings point toward the next place.

## Park in the loading zone

The loading zone is the marked area by the wall where your alliance loads game pieces. To park in it, you do not pick the exact spot. The library picks a spot inside the zone for you:

{% capture java_code %}
Path toZone = park.parkPathToZone(BiobuzzField.redLoadingZone(), 3.0);
follower.follow(toZone);
{% endcapture %}
{% capture kotlin_code %}
val toZone = park.parkPathToZone(BiobuzzField.redLoadingZone(), 3.0)
follower.follow(toZone)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `BiobuzzField.redLoadingZone()` for red or `BiobuzzField.blueLoadingZone()` for blue. The `3.0` is how far inside the zone the robot's back face should end up, in inches. It is often called `innerVal`. Start with `3.0` and change it if the robot stops too far in or not far enough.

Two things to know:

- The zone is narrower than most robots, so the whole robot may not fit inside it. The library gets as much of the robot in as fits, and keeps the rest on the field. That is expected, not a bug.
- If your robot is already in the zone — touching the edge counts — `parkPathToZone` throws an error instead of giving you a route. That means there is nothing to do: you are already parked.

Loading-zone parking is part of version `v0.3.2`, released December 22, 2026.

### The other zone forms

{% capture java_code %}
// Same, with a planner you choose:
Path e = park.parkPathToZone(BiobuzzField.blueLoadingZone(), 3.0,
        new DijkstraParkAlgorithm());

// Just the stopping spot, no route (from where the robot is now):
Pose stop = park.parkTarget(BiobuzzField.redLoadingZone(), 3.0);

// Just the stopping spot, from a start you choose:
Pose stopFrom = park.parkTarget(new Pose(40.0, 108.0, 0.0),
        BiobuzzField.redLoadingZone(), 3.0);
{% endcapture %}
{% capture kotlin_code %}
// Same, with a planner you choose:
val e = park.parkPathToZone(BiobuzzField.blueLoadingZone(), 3.0,
        DijkstraParkAlgorithm())

// Just the stopping spot, no route (from where the robot is now):
val stop = park.parkTarget(BiobuzzField.redLoadingZone(), 3.0)

// Just the stopping spot, from a start you choose:
val stopFrom = park.parkTarget(Pose(40.0, 108.0, 0.0),
        BiobuzzField.redLoadingZone(), 3.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`parkTarget` is useful when you want to check or adjust the stopping spot before routing to it — for example, `park.parkPath(stop)` after inspecting `stop`. The stopping spot's heading is always `0` (facing east). Both `parkTarget` forms throw the same "already in the zone" error. The maths behind the spot is explained under `ParkZone` on [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

## When there is no route

If no route exists, `parkPath`, `parkPoses`, and `parkPathToZone` throw an error called `NoRouteException` instead of returning a path. This usually means the parking spot is inside an obstacle, or too close to one for a robot your size. Move the spot and try again.

Always be ready for this error, so your autonomous does not crash if it happens in a match:

{% capture java_code %}
try {
    follower.follow(park.parkPath(new Pose(120.0, 72.0, 0.0)));
} catch (NoRouteException noRoute) {
    // No route: stay where you are, or try a different spot.
    System.out.println(noRoute.getMessage());
}
{% endcapture %}
{% capture kotlin_code %}
try {
    follower.follow(park.parkPath(Pose(120.0, 72.0, 0.0)))
} catch (noRoute: NoRouteException) {
    // No route: stay where you are, or try a different spot.
    println(noRoute.message)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The message says why, in words. Turning on [Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}) shows the same reason as a warning, even if you catch the error.

## Which planner it uses

An **algorithm** is a step-by-step method for solving a problem. A parking algorithm is the method that finds the route. By default the library uses one called **A\*** (say "A-star"). It is the one you want. There is an older one called **Dijkstra** (say "DIKE-stra"). It sometimes cannot find a route that exists, so only use it if you have a reason to.

Both are used the same way. Pass one as the extra argument, as in the examples above:

- `new AStarParkAlgorithm()` — A* with the default 1.0 inch of clearance.
- `new AStarParkAlgorithm(2.0)` — A* keeping 2.0 inches of clearance beyond the robot. More clearance is safer but can make tight routes stop existing. Less clearance fits through tighter gaps but risks clipping.
- `new DijkstraParkAlgorithm()` and `new DijkstraParkAlgorithm(2.0)` — the same choice for Dijkstra.

How they differ, in plain words:

- **A\*** divides the field into a grid of squares, about 5.9 inches each (24 by 24 over the 141.5-inch field), and searches square by square, always trying the most promising direction first. Every leg of the returned route is checked to stay clear of the grown obstacles. It finds routes in tight spots, including starts or goals just outside an obstacle.
- **Dijkstra** tries routes through 9 fixed points spread over the field (at 18, 70.75, and 123.5 inches on each axis), joined by straight lines that stay clear of obstacles, and picks the shortest. Routes stay well away from the hive, but if no chain of those fixed points connects your start to your goal, it gives up — even when a route exists.

Both are built for the 141.5-inch BIOBUZZ field. On a different field size, their grid and fixed points would be wrong. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

## Use a planner directly, without Pedro

The `park` planner above is the Pedro half. The core planners work on their own, in waypoints, which is what you want in tests, in a simulator, or without Pedro Pathing. This is the smallest example:

{% capture java_code %}
import com.rmsftc.autopark.algorithms.AStarParkAlgorithm;
import com.rmsftc.autopark.algorithms.ParkAlgorithm;
import com.rmsftc.autopark.sample.BiobuzzField;
import com.rmsftc.autopark.util.PathResult;
import com.rmsftc.autopark.util.Waypoint;
import java.util.List;

ParkAlgorithm planner = new AStarParkAlgorithm();
PathResult result = planner.calculatePathToPark(robot,
        new Waypoint(24.0, 24.0, 0.0),      // start
        new Waypoint(120.0, 72.0, 0.0),     // parking spot
        BiobuzzField.obstacles());          // hive bases and flowers
List<Waypoint> route = result.getPath();
boolean noRoute = route.isEmpty(); // empty means: no route exists
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.algorithms.AStarParkAlgorithm
import com.rmsftc.autopark.algorithms.ParkAlgorithm
import com.rmsftc.autopark.sample.BiobuzzField
import com.rmsftc.autopark.util.PathResult
import com.rmsftc.autopark.util.Waypoint

val planner: ParkAlgorithm = AStarParkAlgorithm()
val result: PathResult = planner.calculatePathToPark(robot,
        Waypoint(24.0, 24.0, 0.0),          // start
        Waypoint(120.0, 72.0, 0.0),         // parking spot
        BiobuzzField.obstacles())           // hive bases and flowers
val route = result.getPath()
val noRoute = route.isEmpty() // empty means: no route exists
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`ParkAlgorithm` is an **interface**: a promise that a planner has a `calculatePathToPark(robot, start, end, obstacles)` method. A* and Dijkstra both keep that promise, so swapping planners changes one line. The method returns the route from the exact start to the exact end, or an **empty route** when no route exists — start or goal inside a grown obstacle, or no way through. Core planners never throw for "no route"; only the Pedro half turns empty into `NoRouteException`.

In autonomous, pass `BiobuzzField.allObstacles(true)` instead of `obstacles()`, so the middle line is avoided too. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

### `findPath`: the lower-level search

Each planner also has a `findPath(start, end, forbiddenSpace)` method. **Forbidden space** is the already-grown obstacles as one JTS shape (JTS is the geometry library that comes with FtcAutoPark). `calculatePathToPark` builds that shape from your robot size and obstacles, then calls `findPath`. Call `findPath` yourself only if you need control over exactly how obstacles are grown:

{% capture java_code %}
import java.util.List;
import org.locationtech.jts.geom.Geometry;

Geometry forbidden = BiobuzzField.obstacles()[0].geometry().buffer(13.0);
List<Waypoint> found = new AStarParkAlgorithm().findPath(
        new Waypoint(24.0, 24.0, 0.0), new Waypoint(120.0, 72.0, 0.0), forbidden);
{% endcapture %}
{% capture kotlin_code %}
import org.locationtech.jts.geom.Geometry

val forbidden: Geometry = BiobuzzField.obstacles()[0].geometry().buffer(13.0)
val found = AStarParkAlgorithm().findPath(
        Waypoint(24.0, 24.0, 0.0), Waypoint(120.0, 72.0, 0.0), forbidden)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Here `buffer(13.0)` grows one obstacle by 13 inches on every side — roughly half a 17-inch robot's diagonal plus clearance. If you grow too little, the route can clip obstacles with the robot's body. If you grow too much, routes stop existing. For normal use, `calculatePathToPark` gets this right for you. `findPath` returns an empty list when trapped, same as above. Dijkstra's `findPath` has the same shape.

The shared growing and line-of-sight maths lives in an internal helper called `PathfinderSupport`. It is not public, so your code cannot call it. It is mentioned here only so the name is not a mystery if you read the source.

## Write your own parking planner

Because `ParkAlgorithm` is an interface with one method, you can supply your own — for a test, a simulator, or a strategy the built-in planners do not cover. The smallest example always drives in one straight line, ignoring obstacles:

{% capture java_code %}
import com.rmsftc.autopark.util.SimplePathResult;
import java.util.Arrays;

ParkAlgorithm straightLine = (config, start, end, obstacles) ->
        SimplePathResult.of(Arrays.asList(start, end));

Path custom = park.parkPath(new Pose(120.0, 72.0, 0.0), straightLine);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.SimplePathResult

val straightLine = ParkAlgorithm { config, start, end, obstacles ->
    SimplePathResult.of(listOf(start, end))
}

val custom = park.parkPath(Pose(120.0, 72.0, 0.0), straightLine)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Your planner must keep the same promise: return a route from the exact start to the exact end, or an empty route when there is none. Returning `null` breaks callers. `SimplePathResult` is explained on [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

## One-call parking without setup: `BiobuzzPark`

If you do not want to set up an `AutoPark` planner at all, `BiobuzzPark` parks and leaves on the BIOBUZZ field in single calls. You pass the robot size and both poses every time:

{% capture java_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark;

Path quick = BiobuzzPark.parkPath(robot,
        new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0));
Path quickDijkstra = BiobuzzPark.parkPath(robot,
        new Pose(24.0, 24.0, 0.0), new Pose(120.0, 72.0, 0.0),
        new DijkstraParkAlgorithm());
follower.follow(quick);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark

val quick = BiobuzzPark.parkPath(robot,
        Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0))
val quickDijkstra = BiobuzzPark.parkPath(robot,
        Pose(24.0, 24.0, 0.0), Pose(120.0, 72.0, 0.0),
        DijkstraParkAlgorithm())
follower.follow(quick)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

These use the hive bases and flowers, but **not** the middle line, and they throw `NoRouteException` when there is no route, like `parkPath` does. `BiobuzzPark.leavePath(robot, start)` is the matching one-call leave, on the [Leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}) page. For anything beyond one call — current-pose starts, zones, target routes — set up `AutoPark` once instead; see [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

Next, learn how to [leave the starting wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}) at the start of autonomous.
