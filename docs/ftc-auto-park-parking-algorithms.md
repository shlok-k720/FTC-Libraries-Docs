---
layout: page
library: ftc-auto-park
topic: parking-algorithms
permalink: /docs/ftc-auto-park/parking-algorithms/
title: Parking
description: Plan a route to a parking spot, or into the loading zone.
---

Parking means driving to a spot at the end of autonomous and stopping there. You give the library the spot. It finds a route around the hive bases and flowers.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first.

## Park at a spot you choose

{% capture java_code %}
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0));
follower.follow(toPark);
{% endcapture %}
{% capture kotlin_code %}
val toPark = park.parkPath(Pose(120.0, 72.0, 0.0))
follower.follow(toPark)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The numbers are the parking spot, in inches, plus which way the robot should face at the end. The route starts from wherever your robot is now.

The library keeps your robot away from obstacles. It treats each obstacle as bigger than it really is — bigger by about half your robot's diagonal, plus 1 inch — so the robot's body does not clip anything on the way past.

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

Use `BiobuzzField.redLoadingZone()` for red or `BiobuzzField.blueLoadingZone()` for blue. The `3.0` is how far inside the zone the robot should end up, in inches. Start with `3.0` and change it if the robot stops too far in or not far enough.

Two things to know:

- The zone is narrower than most robots, so the whole robot may not fit inside it. The library gets as much of the robot in as fits. That is expected, not a bug.
- If your robot is already in the zone, `parkPathToZone` throws an error instead of giving you a route. That means there is nothing to do — you are already parked.

The loading-zone code is not in a release yet. It only exists in the library's source code for now.

## When there is no route

If no route exists, `parkPath` throws an error called `NoRouteException` instead of returning a path. This usually means the parking spot is inside an obstacle, or too close to one for a robot your size. Move the spot and try again. Always be ready for this error, so your autonomous does not crash if it happens in a match.

## Which planner it uses

By default the library uses a planner called A*. It is the one you want. There is an older planner called Dijkstra. It sometimes cannot find a route that exists, so only use it if you have a reason to. To use it, pass it as an extra argument:

{% capture java_code %}
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0), new DijkstraParkAlgorithm());
{% endcapture %}
{% capture kotlin_code %}
val toPark = park.parkPath(Pose(120.0, 72.0, 0.0), DijkstraParkAlgorithm())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Next, learn how to [leave the starting wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}) at the start of autonomous.
