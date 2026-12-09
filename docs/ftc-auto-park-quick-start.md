---
layout: page
library: ftc-auto-park
topic: quick-start
permalink: /docs/ftc-auto-park/quick-start/
title: Plan your first route
description: Plan one parking route and hand it to Pedro Pathing.
---

This page plans one parking route: your robot drives to a parking spot, going around the obstacles. It uses Pedro Pathing to drive. Pedro Pathing is a separate library that drives your robot along a path — a path is the route, in the form Pedro understands. If you do not use Pedro Pathing, this example will not work for you.

One thing to know: the `AutoPark` class used here is not in a release yet. It only exists in the library's source code for now. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}).

## Step 1: Tell the library how big your robot is

Measure your robot, then add this code where you set up your OpMode. Change `17.0` to your robot's real width and length, in inches:

{% capture java_code %}
import com.rmsftc.autopark.util.RobotConfig;

RobotConfig robot = new RobotConfig();
robot.setBotWidth(17.0);
robot.setBotLength(17.0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.RobotConfig

val robot = RobotConfig()
robot.setBotWidth(17.0)
robot.setBotLength(17.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The library uses the size to keep your robot from hitting obstacles. If the size is wrong, the route may pass too close to things.

## Step 2: Set up the planner

Add this after Step 1:

{% capture java_code %}
import com.rmsftc.autopark.ftc.AutoPark;

AutoPark park = AutoPark.biobuzz(() -> currentPose, robot);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.ftc.AutoPark

val park = AutoPark.biobuzz({ currentPose }, robot)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`currentPose` is where your robot is right now. A pose is a place on the field plus which way the robot faces. Your Pedro Pathing setup already tracks this — use that value. The small function part (`() -> currentPose` in Java, `{ currentPose }` in Kotlin) means "ask for the current pose whenever you need it," so the planner always uses the newest position.

`biobuzz` means the planner is already set up for the BIOBUZZ field, with its obstacles. You do not set up the field yourself.

## Step 3: Ask for a parking route

When you want to park, add this:

{% capture java_code %}
import com.pedropathing.math.Pose;
import com.pedropathing.paths.Path;

Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0));
{% endcapture %}
{% capture kotlin_code %}
import com.pedropathing.math.Pose
import com.pedropathing.paths.Path

val toPark = park.parkPath(Pose(120.0, 72.0, 0.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The numbers are the parking spot: `120.0` and `72.0` are inches on the field, and `0.0` is which way the robot should face at the end. Change them to your parking spot.

The route starts from wherever your robot is now. You do not pass the start.

## Step 4: Drive the route

Give the path to your Pedro Follower. The Follower is the part of Pedro Pathing that drives the robot along a path:

{% capture java_code %}
follower.follow(toPark);
{% endcapture %}
{% capture kotlin_code %}
follower.follow(toPark)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Keep running your Follower in your loop the way you already do with Pedro Pathing. To check whether the robot has arrived, use:

{% capture java_code %}
follower.atParametricEnd()
{% endcapture %}
{% capture kotlin_code %}
follower.atParametricEnd()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

It returns `true` when the robot reaches the end of the path.

## Check it worked

Run it on the robot, or first check the route on paper: the robot should drive to the parking spot without crossing a hive base or a flower.

## Common mistake

If `parkPath` throws an error called `NoRouteException`, it means no route exists. Usually the parking spot is inside an obstacle, or too close to one for a robot your size. Move the parking spot and try again.

Next, learn more about [parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}), including parking in the loading zone.
