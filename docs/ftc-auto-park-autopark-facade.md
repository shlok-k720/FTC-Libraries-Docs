---
layout: page
library: ftc-auto-park
topic: autopark-facade
permalink: /docs/ftc-auto-park/autopark-facade/
title: Use with Pedro Pathing
description: Get a path from FtcAutoPark and drive it with your Pedro Follower.
---

Pedro Pathing is a separate library that drives your robot. FtcAutoPark only finds the route. This page shows how the two fit together.

You need Pedro Pathing already set up on your robot, with a Follower. The Follower is the part of Pedro that drives the robot along a path. FtcAutoPark does not create it for you, and it never drives the robot itself.

One thing to know: the `AutoPark` class on this page is not in a release yet. It only exists in the library's source code for now. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}).

## Step 1: Set up the planner

{% capture java_code %}
AutoPark park = AutoPark.biobuzz(() -> currentPose, robot);
{% endcapture %}
{% capture kotlin_code %}
val park = AutoPark.biobuzz({ currentPose }, robot)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`currentPose` is where your robot is now, from your Pedro setup. A pose is a place on the field plus which way the robot faces. `robot` is your robot's size, from [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}). `biobuzz` means the planner is set up for the BIOBUZZ field and its obstacles.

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

Each route starts from wherever your robot is now.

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
follower.atParametricEnd()
{% endcapture %}
{% capture kotlin_code %}
follower.atParametricEnd()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

It returns `true` at the end of the path.

## If there is no route

If no route exists, these methods throw an error called `NoRouteException` instead of returning a path. Be ready for it, so your autonomous does not crash. The usual cause is a target inside an obstacle or too close to one. See [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}).

## Warning: routes can cross the middle line

The `biobuzz` setup does not include the field's middle line as an obstacle. In autonomous, a route could cross to the other alliance's side. If your routes must stay on your side, the planner needs the middle line added. That takes the longer setup where you pass the obstacles yourself, including `BiobuzzField.allObstacles(true)` — the `true` means "include the middle line, because this is autonomous."

## Converting places by hand

You rarely need this. The planner already speaks in Pedro poses. But if you use the camera route from [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}), it gives you places in the library's own form, called waypoints. Convert them like this:

{% capture java_code %}
Pose pose = PoseConversions.toPedro(waypoint);
Waypoint waypoint = PoseConversions.toWaypoint(pose);
{% endcapture %}
{% capture kotlin_code %}
val pose = PoseConversions.toPedro(waypoint)
val waypoint = PoseConversions.toWaypoint(pose)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The numbers do not change. A waypoint and a pose hold the same inches and the same heading. Converting does not fix a wrong measurement — if a route looks mirrored or turned, the numbers going in were wrong.

Next, if something goes wrong, check [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}).
