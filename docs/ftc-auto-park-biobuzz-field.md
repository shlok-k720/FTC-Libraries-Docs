---
layout: page
library: ftc-auto-park
topic: biobuzz-field
permalink: /docs/ftc-auto-park/biobuzz-field/
title: Field and robot size
description: Set your robot's size. The BIOBUZZ field is already set up.
---

Every route depends on two things: how big your robot is, and where things are on the field. You set the robot size. The field is already set up for BIOBUZZ.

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

Change `17.0` to your real measurements. If you do not set them, the library assumes 18 by 18 inches, which may not be your robot.

Two rules:

- You can set each one only once. Setting it a second time throws an error. If your robot changes size, make a new `RobotConfig`.
- Measure the robot as it will be while driving the route. If your intake sticks out during the route, include it. The library only knows the rectangle you give it — it does not know about arms or intakes moving.

## The field

The BIOBUZZ field in this library is 141.5 by 141.5 inches. Positions are measured in inches from one corner of the field: `x` grows to the east, `y` grows to the north. A heading of `0` faces east, and headings are in radians, not degrees. For example, facing north is about `1.57`, not `90`.

Use the same measurements everywhere: your robot's position, your targets, and your parking spots must all use this system. If your robot's position comes from Pedro Pathing, it already does.

One trap: when the library prints a place for you to read, it shows the heading in degrees. Do not copy that number back into your code — your code needs radians.

## Obstacles are already set up

An obstacle is a place the robot must not drive through. The BIOBUZZ setup already includes both hive bases and all four flowers. You do not add them yourself, and you pass them to the planner exactly as they are — the library makes them bigger on its own to fit your robot, as explained in [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}).

The walls are not obstacles. The library keeps routes inside the field on its own. Do not add wall rectangles yourself.

## The middle line in autonomous

In autonomous, your robot must stay on your alliance's side of the field. The middle line is at `x = 70.75`. The planner can treat it as an obstacle so routes stay on your side — but the simple setup from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) does not include it, so a route could cross the middle. If that matters for your autonomous, read the warning in [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

This field setup is only for BIOBUZZ. Do not use it for a different field without checking every measurement.

Next, see how to [use the routes with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).
