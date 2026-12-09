---
layout: page
library: ftc-auto-park
topic: target-routing
permalink: /docs/ftc-auto-park/target-routing/
title: Follow targets
description: Drive through a list of places, or through balls your camera sees.
---

Sometimes you want the robot to visit several places in one route — for example, drive over three balls to pick them up. Give the library the list of places. It works out a route that visits them and avoids the obstacles.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first.

## Drive through places you choose

{% capture java_code %}
Path route = park.routePath(targets);
follower.follow(route);
{% endcapture %}
{% capture kotlin_code %}
val route = park.routePath(targets)
follower.follow(route)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`targets` is your list of places, as Pedro poses. A pose is a place on the field plus which way the robot faces.

The library visits the nearest target first, then the nearest one after that, and so on. The route is made of straight lines between targets. It does not promise the shortest possible order — nearest first is simple, but sometimes a different order would be shorter.

## Check which targets were reached

A target might be impossible to reach, for example if it is inside an obstacle. The library skips it and plans the rest of the route without it. It does not stop or crash.

So after planning, check what was skipped:

{% capture java_code %}
park.getLastUnvisitedTargets()
{% endcapture %}
{% capture kotlin_code %}
park.getLastUnvisitedTargets()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This gives you the targets the route will not visit. If it is empty, the route visits everything. If no target can be reached at all, `routePath` throws an error instead of returning a path.

## A smooth route instead of straight lines

Straight lines make the robot slow down at every target. If you want one smooth curve through the targets instead, use the smooth planner. It works on places you already know:

{% capture java_code %}
FollowAlgorithm woven = new WeaverRoutePlanner();
FollowResult smooth = woven.follow(config, robotPose, targets, BiobuzzField.allObstacles(true));
{% endcapture %}
{% capture kotlin_code %}
val woven = WeaverRoutePlanner()
val smooth = woven.follow(config, robotPose, targets, BiobuzzField.allObstacles(true))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Two numbers you can change when you create it: how far to keep from obstacles (default 4 inches), and your intake width, so the robot aims its intake at each target instead of its centre (default 0, which means aim the centre). For example, `new WeaverRoutePlanner(4.0, 12.0)`.

Note: this planner uses the library's own place type, called a waypoint, not Pedro poses. A waypoint holds the same numbers as a pose. To drive the smooth route with Pedro, convert it as shown in [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

## Balls your camera sees

If your camera can see balls but you do not know where they are on the field, the library can estimate their places from what the camera reports, then plan a route through them:

{% capture java_code %}
IntakeBallPath.CameraMount mount = new IntakeBallPath.CameraMount(6.0, 35.0, 0.0, 0.0);
PathResult balls = IntakeBallPath.generateIntakePath(
        robotPose, detections, mount, 3, new IntakeBallPath.Tunables(),
        BiobuzzField.allObstacles(true));
{% endcapture %}
{% capture kotlin_code %}
val mount = IntakeBallPath.CameraMount(6.0, 35.0, 0.0, 0.0)
val balls = IntakeBallPath.generateIntakePath(
        robotPose, detections, mount, 3, IntakeBallPath.Tunables(),
        BiobuzzField.allObstacles(true))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`detections` is what your camera reports for each ball: how sure it is, how big the ball looks, and how far left or right and up or down it is. `3` is the most balls to visit. `mount` describes your camera: how high it is, how far it tilts down, and how far forward and sideways it sits from the robot's centre, all in inches and degrees.

**Do not trust this until you measure your robot.** The numbers above are examples, not measurements. Before using it in a match:

1. Measure your real camera: its height, its tilt, and its position on the robot. Put those numbers in `CameraMount`.
2. Check the distance estimates against a tape measure, and adjust the settings in `Tunables` until they match.
3. Test on the real robot with the intake running. Driving over a ball is not the same as picking it up. This library only plans the route — it does not run your intake.

Also, the route is planned from one camera look. If balls move, plan again from a fresh look.

Next, check your [field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}) settings, because every route depends on them.
