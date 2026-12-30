---
layout: page
library: ftc-auto-park
topic: core-types
permalink: /docs/ftc-auto-park/core-types/
title: Core types
description: The small types every planner shares — places, robot size, obstacles, zones, and results.
---

The planners share a few small types. A **type** is a kind of value, like a place or an obstacle. This page explains each one, smallest first. Most teams only need `RobotConfig` and, now and then, `Waypoint`. The rest are here so nothing in the library is a mystery.

All of these live in the `:core` part of the library, which has no Pedro Pathing in it. That is why places here are called waypoints, not Pedro poses. A **waypoint** is a place on the field plus which way the robot faces. A Pedro **pose** holds the same numbers. [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}) shows how to convert between them.

Units everywhere on this page: inches for places and sizes, radians for headings. A heading of `0` faces east (toward bigger `x`). Facing north is about `1.57`, not `90`.

## `Waypoint` — one place

The smallest example: make a waypoint and read it back.

{% capture java_code %}
import com.rmsftc.autopark.util.Waypoint;

Waypoint place = new Waypoint(24.0, 72.0, 0.0);
double x = place.x;           // 24.0, inches east from the corner
double y = place.y;           // 72.0, inches north from the corner
double heading = place.heading; // 0.0 radians, facing east
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.Waypoint

val place = Waypoint(24.0, 72.0, 0.0)
val x = place.x               // 24.0, inches east from the corner
val y = place.y               // 72.0, inches north from the corner
val heading = place.heading   // 0.0 radians, facing east
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The three fields — `x`, `y`, and `heading` — cannot be changed after you make the waypoint. To move a place, make a new `Waypoint`.

Two helpers turn a waypoint into a list of its three numbers, in `x`, `y`, `heading` order:

{% capture java_code %}
import java.util.List;

double[] asArray = place.asArray();              // {24.0, 72.0, 0.0}
List<Double> asList = place.asList();            // [24.0, 72.0, 0.0]
String text = place.toString();                  // "(24.00, 72.00, 0.00)"
{% endcapture %}
{% capture kotlin_code %}
val asArray = place.asArray()   // doubleArrayOf(24.0, 72.0, 0.0)
val asList = place.asList()     // [24.0, 72.0, 0.0]
val text = place.toString()     // "(24.00, 72.00, 0.00)"
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One trap: `toString()` prints the heading in **degrees**, so you can read it. Your code always needs radians. Do not copy a printed heading back into code.

## `RobotConfig` — how big your robot is

Every planner needs your robot's size, so routes keep the whole robot body away from obstacles, not just its centre.

{% capture java_code %}
import com.rmsftc.autopark.util.RobotConfig;

RobotConfig robot = new RobotConfig();
robot.setBotWidth(17.0);   // inches, side to side
robot.setBotLength(17.0);  // inches, front to back
double width = robot.getBotWidth();   // 17.0
double length = robot.getBotLength(); // 17.0
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.RobotConfig

val robot = RobotConfig()
robot.setBotWidth(17.0)    // inches, side to side
robot.setBotLength(17.0)   // inches, front to back
val width = robot.getBotWidth()    // 17.0
val length = robot.getBotLength()  // 17.0
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Rules to know:

- If you set nothing, the library assumes 18 by 18 inches. That may not be your robot, so set both.
- You can set each one **only once**. Setting it a second time throws an error (`FinalVar can only be set once`). If your robot changes size, make a new `RobotConfig`.
- Measure the robot as it will be while driving the route. If an intake sticks out during the route, include it. The library only knows the rectangle you give it.

See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}) for how the size is used.

## `Obstacle` — a place the robot must not drive through

An **obstacle** is a forbidden region on the field: a hive base, a flower, the middle line. You normally do not make these yourself — the BIOBUZZ field already has them. Make your own only for a custom field, or to add one extra thing to avoid.

The smallest example is a rectangle. Give the lower-left corner, then the upper-right corner, in inches:

{% capture java_code %}
import com.rmsftc.autopark.util.Obstacle;

Obstacle box = Obstacle.rect(40.0, 50.0, 46.0, 94.0);
Obstacle disc = Obstacle.circle(70.75, 70.75, 6.0); // centre x, centre y, radius
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.Obstacle

val box = Obstacle.rect(40.0, 50.0, 46.0, 94.0)
val disc = Obstacle.circle(70.75, 70.75, 6.0) // centre x, centre y, radius
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

- `Obstacle.rect(minX, minY, maxX, maxY)` — a rectangle lined up with the field walls.
- `Obstacle.circle(centerX, centerY, radiusIn)` — a disc.
- `Obstacle.polygon(points...)` — any shape with straight edges. Give at least 3 corner points; the shape closes itself. Points are JTS `Coordinate` values. **JTS** is a geometry library (shapes and maths about shapes) that comes with FtcAutoPark; you only meet it here and in `findPath` on the [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) page.

{% capture java_code %}
import org.locationtech.jts.geom.Coordinate;

Obstacle triangle = Obstacle.polygon(
        new Coordinate(10.0, 10.0),
        new Coordinate(30.0, 10.0),
        new Coordinate(20.0, 30.0));
{% endcapture %}
{% capture kotlin_code %}
import org.locationtech.jts.geom.Coordinate

val triangle = Obstacle.polygon(
        Coordinate(10.0, 10.0),
        Coordinate(30.0, 10.0),
        Coordinate(20.0, 30.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Pass obstacles at their **real** size. Do not make them bigger yourself: the planners grow each obstacle by about half your robot's diagonal, plus a little clearance, so the robot's body clears it. If you grow them too, routes get pushed farther away than they need to be, and some routes stop existing.

Two lower-level pieces, for completeness:

- `new Obstacle(geometry)` builds an obstacle from any JTS shape (`Geometry`) directly. Use it only if `rect`, `circle`, and `polygon` cannot make your shape.
- `obstacle.geometry()` gives that JTS shape back. The planners use it; you rarely need it.

{% capture java_code %}
import org.locationtech.jts.geom.Geometry;

Geometry shape = box.geometry();
Obstacle sameBox = new Obstacle(shape);
{% endcapture %}
{% capture kotlin_code %}
val shape = box.geometry()
val sameBox = Obstacle(shape)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## `ParkZone` — a rectangle to park inside

A **park zone** is a rectangle the robot should end up inside — the loading zone, in BIOBUZZ. You normally get one from `BiobuzzField.redLoadingZone()` or `blueLoadingZone()`. Make your own only for a custom zone.

{% capture java_code %}
import com.rmsftc.autopark.util.ParkZone;

ParkZone zone = new ParkZone(0.0, 96.0, 12.0, 120.0); // minX, minY, maxX, maxY
double centreX = zone.centroidX(); // 6.0, middle of the zone
double centreY = zone.centroidY(); // 108.0
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.ParkZone

val zone = ParkZone(0.0, 96.0, 12.0, 120.0) // minX, minY, maxX, maxY
val centreX = zone.centroidX() // 6.0, middle of the zone
val centreY = zone.centroidY() // 108.0
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The four edges are readable fields: `zone.minX`, `zone.minY`, `zone.maxX`, `zone.maxY`. They cannot be changed after you make the zone. Making a zone with no area — for example `minX` bigger than `maxX` — throws an error right away, so a typing mistake fails loudly instead of planning nonsense.

`ParkZone.FIELD_SIZE_INCHES` is `141.5`, the BIOBUZZ field size the zone maths uses to keep the robot on the field.

### Is the robot already in the zone?

`overlapsRobot` answers that. It checks the robot's whole body, and touching the edge counts as overlapping:

{% capture java_code %}
boolean alreadyIn = zone.overlapsRobot(robot, new Waypoint(20.0, 108.0, 0.0));
{% endcapture %}
{% capture kotlin_code %}
val alreadyIn = zone.overlapsRobot(robot, Waypoint(20.0, 108.0, 0.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

### Where exactly should the robot stop?

`parkTarget` works out the exact stopping place inside the zone, for a robot starting at a given place. The last number, often called `innerVal`, is how far inside the zone the back face of the robot should end up, in inches. Start with `3.0`.

{% capture java_code %}
Waypoint stop = zone.parkTarget(robot, new Waypoint(40.0, 108.0, 0.0), 3.0);
{% endcapture %}
{% capture kotlin_code %}
val stop = zone.parkTarget(robot, Waypoint(40.0, 108.0, 0.0), 3.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

What it does, step by step: it finds the closest point on the zone to the robot, moves from there toward the middle of the zone far enough that the robot's back face is `innerVal` inches inside, never goes past the middle, and never puts the robot through a field wall. The end heading is always `0` (facing east).

Two things to know:

- If the robot already overlaps the zone, `parkTarget` throws an error instead of returning a place. That means there is nothing to do — you are already parked. Check `overlapsRobot` first if you want to avoid the error.
- The zone is narrower than most robots, so the whole robot may not fit inside. The library gets as much in as fits. That is expected, not a bug.

There is a longer form, `parkTarget(robot, start, innerVal, fieldSizeInches)`, for a field that is not 141.5 inches. The short form above is the same call with `141.5` filled in.

Most teams never call these directly: `park.parkPathToZone(zone, 3.0)` on the [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) page does the target maths and the route in one call.

## `PathResult` and `SimplePathResult` — a planned route

When a core planner finishes, it hands back a **result**. Every result can give you its route as a list of waypoints, in driving order:

{% capture java_code %}
import com.rmsftc.autopark.util.PathResult;
import java.util.List;

List<Waypoint> route = pathResult.getPath();
boolean noRoute = route.isEmpty();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.PathResult

val route = pathResult.getPath()
val noRoute = route.isEmpty()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`PathResult` is an **interface**: a promise that a type has a `getPath()` method, without saying how it works inside. Parking, leaving, and ball routes all return some kind of `PathResult`, so code that only needs the route works with all of them.

Important difference between the two halves of the library:

- Core planners (this page, [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}), [Leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }})) return an **empty list** when no route exists. They do not throw.
- The Pedro half (`AutoPark` and friends) throws `NoRouteException` instead, because a Pedro path needs at least 2 places.

`SimplePathResult` is the plain result type: just a list of waypoints, nothing else. You need it only if you write your own planner (see the custom planner examples on the Parking and Leaving pages), or to make an empty result yourself:

{% capture java_code %}
import com.rmsftc.autopark.util.SimplePathResult;
import java.util.List;

SimplePathResult empty = SimplePathResult.empty();          // no route
SimplePathResult one = SimplePathResult.of(route);         // wrap a list
SimplePathResult two = new SimplePathResult(route);        // same, longer form
List<Waypoint> back = one.getPath();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.SimplePathResult

val empty = SimplePathResult.empty()   // no route
val one = SimplePathResult.of(route)   // wrap a list
val two = SimplePathResult(route)      // same, longer form
val back = one.getPath()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`FollowResult`, the result for driving through targets, has more in it — which targets were visited and which were skipped. It is explained on [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

## Internal helpers you should not use

Two names you might see in error messages or source code are **internal** — part of how the library works inside, not tools for your code:

- `FinalVar` holds a number that can be set only once. `RobotConfig` uses it, which is why setting your robot's width twice throws `FinalVar can only be set once`. Its `getValue()` and `set(...)` methods exist for `RobotConfig`'s own use. Do not use them directly; make a new `RobotConfig` instead.
- `PathfinderSupport` and `FieldClamp` are shared maths for the planners (growing obstacles, keeping routes inside the field). They are not public, so your code cannot call them. If a route looks wrong, the fix is in your inputs — robot size, obstacles, targets — not in these.

Next, plan a route: [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}), [Leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}), or [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}). Every type and method in the library is listed in the [API reference]({{ '/docs/ftc-auto-park/api-reference/' | relative_url }}).
