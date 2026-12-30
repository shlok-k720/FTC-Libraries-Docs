---
layout: page
library: ftc-auto-park
topic: leaving
permalink: /docs/ftc-auto-park/leaving/
title: Leaving the starting wall
description: Move your robot away from the wall it started against.
---

At the start of autonomous, your robot sits against a wall. Leaving means moving away from that wall so the robot no longer touches it. This library finds the shortest move that does that.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first. The library builds the path; your Pedro Follower drives it.

## Leave the wall

The smallest example:

{% capture java_code %}
Path leave = park.leavePath();
follower.follow(leave);
{% endcapture %}
{% capture kotlin_code %}
val leave = park.leavePath()
follower.follow(leave)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That is all. The route starts from wherever your robot is now.

What the move looks like:

- Against one wall, the robot slides straight out from the wall.
- In a corner, the robot moves diagonally, away from both walls.
- The robot keeps facing the same way. Only its position changes.

### The other leave forms

{% capture java_code %}
import java.util.List;

// From a start you choose (for example, planning ahead of time):
Path leaveFrom = park.leavePath(new Pose(9.0, 72.0, 0.0));

// The same move as a list of poses, to check before driving:
List<Pose> leavePlaces = park.leavePoses();
List<Pose> leavePlacesFrom = park.leavePoses(new Pose(9.0, 72.0, 0.0));
{% endcapture %}
{% capture kotlin_code %}
// From a start you choose (for example, planning ahead of time):
val leaveFrom = park.leavePath(Pose(9.0, 72.0, 0.0))

// The same move as a list of poses, to check before driving:
val leavePlaces = park.leavePoses()
val leavePlacesFrom = park.leavePoses(Pose(9.0, 72.0, 0.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Forms with no start ask your localizer for the current pose, once. The pose list is the start, then the leave target — 2 places. The path form joins them with one straight leg, facing the direction of travel.

## If the robot is already clear

If your robot is already away from every wall, `leavePath` and `leavePoses` throw an error called `NoRouteException` instead of giving you a route. That means there is nothing to do. Be ready for this error so your autonomous does not crash:

{% capture java_code %}
try {
    follower.follow(park.leavePath());
} catch (NoRouteException alreadyClear) {
    // Already clear of every wall: nothing to do.
}
{% endcapture %}
{% capture kotlin_code %}
try {
    follower.follow(park.leavePath())
} catch (alreadyClear: NoRouteException) {
    // Already clear of every wall: nothing to do.
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## One warning

Leaving only thinks about walls. It does not check for obstacles near the wall, like a flower. Before you run it in a match, check that nothing is in the way of the move, especially from a corner, where the move is longest.

## What counts as touching a wall?

The robot counts as touching while its body edge is within a small **buffer** of a wall. The buffer is extra room beyond the robot itself. On the BIOBUZZ setup the buffer is 3 inches: the robot must end with its edge more than 3 inches from every wall, not just barely off it. That is why the leave move is a few inches longer than you might expect.

The check uses the robot's rectangle lined up with the field walls — width across `x`, length across `y` — whatever way the robot faces. A robot turned diagonally is treated as its lined-up rectangle, so leave a little extra room in that case.

## Check before you move

Sometimes you want to ask first instead of catching the error. The core leave planner, `LeaveZoneAlgorithm`, answers three questions. This example uses the BIOBUZZ field:

{% capture java_code %}
import com.rmsftc.autopark.leave.algorithms.LeaveZoneAlgorithm;
import com.rmsftc.autopark.sample.BiobuzzField;
import com.rmsftc.autopark.util.Waypoint;

LeaveZoneAlgorithm leavePlanner = new LeaveZoneAlgorithm();
Waypoint here = new Waypoint(9.0, 72.0, 0.0);

boolean touching = leavePlanner.isTouchingWall(robot, here, BiobuzzField.perimeter());
double gap = leavePlanner.distanceToNearestWall(robot, here, BiobuzzField.perimeter());
Waypoint target = leavePlanner.leaveTarget(robot, here, BiobuzzField.perimeter());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.leave.algorithms.LeaveZoneAlgorithm
import com.rmsftc.autopark.sample.BiobuzzField
import com.rmsftc.autopark.util.Waypoint

val leavePlanner = LeaveZoneAlgorithm()
val here = Waypoint(9.0, 72.0, 0.0)

val touching = leavePlanner.isTouchingWall(robot, here, BiobuzzField.perimeter())
val gap = leavePlanner.distanceToNearestWall(robot, here, BiobuzzField.perimeter())
val target = leavePlanner.leaveTarget(robot, here, BiobuzzField.perimeter())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

- `isTouchingWall(robot, place, field)` — `true` while the robot's edge is within the buffer of any wall.
- `distanceToNearestWall(robot, place, field)` — inches from the robot's edge to the nearest wall. Positive when clear, `0` with the edge on the wall, negative if the robot sticks through the wall. Compare it with the buffer (3 inches on BIOBUZZ) to match `isTouchingWall`.
- `leaveTarget(robot, place, field)` — the nearest place that is not touching, same heading. If the robot is already clear, you get the input place back unchanged. This never throws, so it is the safe way to ask "where would leaving take me?"

## Use the leave planner directly, without Pedro

`LeaveZoneAlgorithm` also plans the whole move in waypoints, for tests or code without Pedro:

{% capture java_code %}
import com.rmsftc.autopark.leave.algorithms.LeaveAlgorithm;
import com.rmsftc.autopark.util.PathResult;
import java.util.List;

LeaveAlgorithm planner = new LeaveZoneAlgorithm();
PathResult result = planner.calculatePathToLeave(robot, here, BiobuzzField.perimeter());
List<Waypoint> route = result.getPath(); // start, then target
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.leave.algorithms.LeaveAlgorithm
import com.rmsftc.autopark.util.PathResult

val planner: LeaveAlgorithm = LeaveZoneAlgorithm()
val result: PathResult = planner.calculatePathToLeave(robot, here, BiobuzzField.perimeter())
val route = result.getPath() // start, then target
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`LeaveAlgorithm` is an **interface**: a promise that a planner has a `calculatePathToLeave(robot, start, field)` method. Note the core difference: if the robot is already clear, the route holds just the start place — 1 waypoint, no move — instead of throwing. Only the Pedro half (`park.leavePath()`) turns "nothing to do" into `NoRouteException`, because a Pedro path needs at least 2 places.

You can write your own leave planner the same way as a parking planner — one method, return a `SimplePathResult`, never `null`. See [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) for the pattern and [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}) for `SimplePathResult`.

## `FieldPerimeter` — which field, and what buffer

The third argument above, `BiobuzzField.perimeter()`, is a `FieldPerimeter`: the field rectangle plus the buffer. You need your own only for a different field or a different buffer. The smallest example is a square field:

{% capture java_code %}
import com.rmsftc.autopark.leave.FieldPerimeter;

FieldPerimeter field = new FieldPerimeter(141.5, 3.0); // size, buffer
double width = field.getWidth();   // 141.5
double height = field.getHeight(); // 141.5
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.leave.FieldPerimeter

val field = FieldPerimeter(141.5, 3.0) // size, buffer
val width = field.width   // 141.5
val height = field.height // 141.5
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The square form puts the lower-left corner at `(0, 0)`. The long form gives all four walls, for a rectangle that is not square or does not start at the corner:

{% capture java_code %}
FieldPerimeter rect = new FieldPerimeter(
        0.0,    // minX: west wall
        0.0,    // minY: south wall
        141.5,  // maxX: east wall
        141.5,  // maxY: north wall
        3.0);   // bufferIn: touching while the edge is within this of a wall
double west = rect.getMinX();
double south = rect.getMinY();
double east = rect.getMaxX();
double north = rect.getMaxY();
double buffer = rect.getBufferIn();
{% endcapture %}
{% capture kotlin_code %}
val rect = FieldPerimeter(
        0.0,    // minX: west wall
        0.0,    // minY: south wall
        141.5,  // maxX: east wall
        141.5,  // maxY: north wall
        3.0)    // bufferIn: touching while the edge is within this of a wall
val west = rect.minX
val south = rect.minY
val east = rect.maxX
val north = rect.maxY
val buffer = rect.bufferIn
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

In Java the values are read with `getMinX()`, `getMinY()`, `getMaxX()`, `getMaxY()`, `getBufferIn()`, `getWidth()`, and `getHeight()`. In Kotlin they are properties: `minX`, `minY`, `maxX`, `maxY`, `bufferIn`, `width`, `height`. None of them can be changed after you make the perimeter.

`BiobuzzField.perimeter()` is the 141.5-inch BIOBUZZ field with the 3-inch buffer. `BiobuzzField.perimeter(5.0)` is the same field with a 5-inch buffer, if you want to end farther from the wall. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

## One-call leaving without setup: `BiobuzzPark`

If you do not want to set up an `AutoPark` planner, `BiobuzzPark.leavePath` leaves on the BIOBUZZ field in one call. You pass the robot size and the start pose:

{% capture java_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark;

Path quickLeave = BiobuzzPark.leavePath(robot, new Pose(9.0, 72.0, 0.0));
follower.follow(quickLeave);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.BiobuzzPark

val quickLeave = BiobuzzPark.leavePath(robot, Pose(9.0, 72.0, 0.0))
follower.follow(quickLeave)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

It throws `NoRouteException` when the robot is already clear, like `park.leavePath()` does. The matching one-call park is on the [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) page.

Next, learn how to [drive through a list of targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).
