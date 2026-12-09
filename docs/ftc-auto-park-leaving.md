---
layout: page
library: ftc-auto-park
topic: leaving
permalink: /docs/ftc-auto-park/leaving/
title: Leaving the starting wall
description: Move your robot away from the wall it started against.
---

At the start of autonomous, your robot sits against a wall. Leaving means moving away from that wall so the robot no longer touches it. This library finds the shortest move that does that.

This page uses the `park` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}). Set that up first.

## Leave the wall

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

## If the robot is already clear

If your robot is already away from every wall, `leavePath` throws an error instead of giving you a route. That means there is nothing to do. Be ready for this error so your autonomous does not crash.

## One warning

Leaving only thinks about walls. It does not check for obstacles near the wall, like a flower. Before you run it in a match, check that nothing is in the way of the move, especially from a corner, where the move is longest.

Next, learn how to [drive through a list of targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).
