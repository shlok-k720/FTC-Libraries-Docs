---
layout: page
library: ftc-auto-park
topic: biobuzz-field
permalink: /docs/ftc-auto-park/biobuzz-field/
title: Field and robot size
description: Set your robot's size. The BIOBUZZ field is already set up.
---

Every route depends on two things: how big your robot is, and where things are on the field. You set the robot size. The field is already set up for BIOBUZZ, in a class called `BiobuzzField`.

## Set your robot's size

Measure your robot, then set its width and length in inches:

{% capture java_code %}
RobotConfig robot = new RobotConfig();
robot.setBotWidth(17.0);
robot.setBotLength(17.0);
{% endcapture %}
{% capture kotlin_code %}
val robot = RobotConfig()
robot.setBotWidth(17.0)
robot.setBotLength(17.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Change `17.0` to your real measurements. If you do not set them, the library assumes 18 by 18 inches, which may not be your robot. `robot.getBotWidth()` and `robot.getBotLength()` read the values back.

Two rules:

- You can set each one only once. Setting it a second time throws an error. If your robot changes size, make a new `RobotConfig`.
- Measure the robot as it will be while driving the route. If your intake sticks out during the route, include it. The library only knows the rectangle you give it — it does not know about arms or intakes moving.

`RobotConfig` is explained in full on [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

## The field

The BIOBUZZ field in this library is 141.5 by 141.5 inches. Positions are measured in inches from one corner of the field: `x` grows to the east, `y` grows to the north. A heading of `0` faces east, and headings are in radians, not degrees. For example, facing north is about `1.57`, not `90`.

Use the same measurements everywhere: your robot's position, your targets, and your parking spots must all use this system. If your robot's position comes from Pedro Pathing, it already does.

One trap: when the library prints a place for you to read, it shows the heading in degrees. Do not copy that number back into your code — your code needs radians.

Two constants hold the field's key numbers:

{% capture java_code %}
import com.rmsftc.autopark.sample.BiobuzzField;

double fieldSize = BiobuzzField.FIELD_SIZE_INCHES; // 141.5
double midlineX = BiobuzzField.MIDLINE_X_INCHES;   // 70.75, halfway across
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.sample.BiobuzzField

val fieldSize = BiobuzzField.FIELD_SIZE_INCHES // 141.5
val midlineX = BiobuzzField.MIDLINE_X_INCHES   // 70.75, halfway across
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use these instead of typing `141.5` and `70.75` through your code, so there is one place to check.

## Obstacles are already set up

An obstacle is a place the robot must not drive through. The BIOBUZZ setup already includes both hive bases and all four flowers. You do not add them yourself, and you pass them to the planner exactly as they are — the library makes them bigger on its own to fit your robot, as explained in [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}).

{% capture java_code %}
import com.rmsftc.autopark.util.Obstacle;

Obstacle[] fieldObstacles = BiobuzzField.obstacles();
{% endcapture %}
{% capture kotlin_code %}
val fieldObstacles = BiobuzzField.obstacles()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

So you can check the setup against your field, here is exactly what `obstacles()` returns. Each rectangle is given as west edge, south edge, east edge, north edge, in inches:

| Obstacle | West | South | East | North |
|---|---|---|---|---|
| West hive base | 43.75 | 50.0 | 49.75 | 94.0 |
| East hive base | 91.75 | 50.0 | 97.75 | 94.0 |
| West flower | 0.0 | 45.0 | 4.9 | 51.0 |
| North flower | 45.0 | 136.6 | 51.0 | 141.5 |
| East flower | 136.6 | 93.0 | 141.5 | 99.0 |
| South flower | 93.0 | 0.0 | 99.0 | 4.9 |

The flowers sit flush against the walls. If your field measures differently, do not edit these numbers in place — build your own obstacle list instead, as shown under "Custom fields" below, and check every measurement.

The walls are not obstacles. The library keeps routes inside the field on its own. Do not add wall rectangles yourself: a wall obstacle blocks every start and target near that wall, including your starting pose.

## The middle line in autonomous

In autonomous, your robot must stay on your alliance's side of the field. The middle line is at `x = 70.75`, running the full height of the field. Red is the west side, blue is the east side.

`BiobuzzField.midline()` gives the middle line as an obstacle: a 1-inch-wide rectangle centred on `x = 70.75`. Like every obstacle, the planners grow it to fit your robot, so in practice routes keep roughly 14 inches away from the line on either side. That wide berth is expected — it is your robot's size plus clearance, not a bug.

Most of the time you do not call `midline()` yourself. Use `allObstacles`, which gives the hive bases and flowers, plus the middle line when you ask for it:

{% capture java_code %}
import com.rmsftc.autopark.util.Obstacle;

// Autonomous: hives, flowers, and the middle line. Stay on your side.
Obstacle[] autoObstacles = BiobuzzField.allObstacles(true);

// Teleop: hives and flowers only. Crossing the middle is allowed.
Obstacle[] teleopObstacles = BiobuzzField.allObstacles(false);
{% endcapture %}
{% capture kotlin_code %}
// Autonomous: hives, flowers, and the middle line. Stay on your side.
val autoObstacles = BiobuzzField.allObstacles(true)

// Teleop: hives and flowers only. Crossing the middle is allowed.
val teleopObstacles = BiobuzzField.allObstacles(false)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Warning: the simple `biobuzz` setup from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) does **not** include the middle line, so a route could cross the middle in autonomous. If that matters for your autonomous, use the full setup on [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}) and pass `BiobuzzField.allObstacles(true)` as the obstacles.

## The loading zones

{% capture java_code %}
import com.rmsftc.autopark.util.ParkZone;

ParkZone redZone = BiobuzzField.redLoadingZone();
ParkZone blueZone = BiobuzzField.blueLoadingZone();
{% endcapture %}
{% capture kotlin_code %}
val redZone = BiobuzzField.redLoadingZone()
val blueZone = BiobuzzField.blueLoadingZone()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

- Red loading zone: `x` from 0 to 12, `y` from 96 to 120 — against the west wall.
- Blue loading zone: `x` from 129.5 to 141.5, `y` from 21.5 to 45.5 — against the east wall, the mirror image of red.

Each zone is 12 by 24 inches. Parking in one is covered on the [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) page; the zone type itself is on [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}).

## The field perimeter (for leaving)

Leaving needs the field rectangle and the buffer that decides what counts as touching a wall. That is a `FieldPerimeter`:

{% capture java_code %}
import com.rmsftc.autopark.leave.FieldPerimeter;

FieldPerimeter perimeter = BiobuzzField.perimeter();
FieldPerimeter wider = BiobuzzField.perimeter(5.0);
{% endcapture %}
{% capture kotlin_code %}
val perimeter = BiobuzzField.perimeter()
val wider = BiobuzzField.perimeter(5.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`perimeter()` is the 141.5-inch field with a 3-inch buffer. `perimeter(5.0)` is the same field with a 5-inch buffer, so leaving ends farther from the wall. `FieldPerimeter` itself is explained on [Leaving the starting wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).

## Custom fields

This field setup is only for BIOBUZZ. Do not use it for a different field without checking every measurement. For another field, or a practice field with different obstacles, build the pieces yourself:

{% capture java_code %}
import com.rmsftc.autopark.leave.FieldPerimeter;
import com.rmsftc.autopark.util.Obstacle;
import com.rmsftc.autopark.util.ParkZone;

Obstacle[] myObstacles = new Obstacle[] {
        Obstacle.rect(40.0, 50.0, 46.0, 94.0),
        Obstacle.circle(100.0, 100.0, 6.0)
};
FieldPerimeter myField = new FieldPerimeter(144.0, 3.0); // 144-inch square, 3-inch buffer
ParkZone myZone = new ParkZone(0.0, 96.0, 12.0, 120.0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.leave.FieldPerimeter
import com.rmsftc.autopark.util.Obstacle
import com.rmsftc.autopark.util.ParkZone

val myObstacles = arrayOf(
        Obstacle.rect(40.0, 50.0, 46.0, 94.0),
        Obstacle.circle(100.0, 100.0, 6.0))
val myField = FieldPerimeter(144.0, 3.0) // 144-inch square, 3-inch buffer
val myZone = ParkZone(0.0, 96.0, 12.0, 120.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Pass obstacles at their real size; the planners grow them. Then hand the pieces to the full `AutoPark` setup on [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}), or to a core planner directly.

One limit to know: the parking planners' search grids are built for the 141.5-inch field. On a much bigger or smaller field, A*'s grid and Dijkstra's fixed points no longer match the field, and routes can come back empty or odd. Leaving, target routing, and ball routes do not have this limit. Test on your field before a match.

Next, see how to [use the routes with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).
