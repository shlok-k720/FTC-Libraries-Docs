---
layout: page
library: ftc-auto-park
topic: index
permalink: /docs/ftc-auto-park/
title: FtcAutoPark
description: Find a route for your robot to park, leave, or drive through targets.
---

FtcAutoPark finds a route for your robot. A route is a list of places on the field for the robot to drive through, in order. The library works out the route and avoids the obstacles for you. Your robot still does the driving.

It is made for the BIOBUZZ field. The field, the hive bases, and the flowers are already set up, so you do not have to measure them.

## What it can plan

- **Parking** — a route to a parking spot at the end of autonomous, going around the hive bases and flowers.
- **Leaving** — the shortest move away from the wall your robot started against, so it no longer touches the wall.
- **Parking in the loading zone** — a route into your alliance's loading zone.
- **Driving through targets** — a route that visits a list of places you choose, or balls your camera can see.

## Where to start

1. [Install the library]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) — read this first. The library has not been released yet, and that page explains what that means.
2. [Plan your first route]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) — one small example: park the robot.

After that, read about the job you need: [parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}), [leaving]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}), or [driving through targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

One thing to know: the field setup is only for BIOBUZZ. Do not use it for a different field without checking the measurements first. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).
