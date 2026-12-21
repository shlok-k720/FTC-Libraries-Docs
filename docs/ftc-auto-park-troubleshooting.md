---
layout: page
library: ftc-auto-park
topic: troubleshooting
permalink: /docs/ftc-auto-park/troubleshooting/
title: Troubleshooting
description: Fix common problems with routes and setup.
---

Find your problem below. Each one says what to check first.

## The library will not download

Version `v0.3.0` was released on December 21, 2026, and JitPack builds and serves it. If the download fails, check the [JitPack builds](https://jitpack.io/#shlok-k720/FtcAutoPark) page and your internet connection. Also check the version is written `v0.3.0` with a `v` in front. (The first release, `0.1.0`, had no `v`.) See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) for how to run the library from source instead.

## Pedro Pathing will not download

Pedro Pathing comes from Maven Central, a standard download location your project already has. Do not add the Dairy Foundation location for it, and do not add `maven.pedropathing.com` — that address no longer works.

## "No route" error when parking

The parking spot is probably inside an obstacle, or too close to one for a robot your size. The library treats obstacles as bigger than they are, to fit your robot plus 1 inch. Move the spot farther from obstacles and try again. Also check your robot size is correct, and that your positions use inches from the field corner. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

## Leaving throws an error

Your robot is probably already away from every wall, so there is nothing to leave. That error is expected in that case. See [Leaving the starting wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}).

## Leaving moves the wrong way, or hits something

Leaving only thinks about walls. It does not avoid obstacles near the wall. Check what is near your starting wall yourself, especially in a corner.

## The route skips some targets

A target that cannot be reached is skipped, and the route continues without it. Check which ones were skipped with `park.getLastUnvisitedTargets()`. A target inside an obstacle is the usual cause. See [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

## Parking in the loading zone throws an error

Your robot is probably already in the zone. That error means you are already parked. Touching the edge of the zone counts as being in it.

## The robot does not fit fully in the loading zone

The zone is narrower than most robots. The library gets as much of the robot in as fits, and keeps the rest on the field. That is the most that fits, not a bug.

## The route crosses the middle line in autonomous

The simple `biobuzz` setup does not include the middle line as an obstacle. See the warning in [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

## The robot drives somewhere different from the route

Check your numbers. Positions are inches from the field corner, and headings are in radians, not degrees. When the library prints a place, it shows the heading in degrees — do not copy that number into your code. Also check that your robot's reported position matches where it really is on the field.

## Balls are in the wrong place

The camera numbers are examples until you measure your robot. Measure the camera's height, tilt, and position, and check the distance estimates against a tape measure. See [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}).

## "FinalVar can only be set once" error

You set your robot's width or length twice. Each can be set only once. Make a new `RobotConfig` instead of changing the old one.

## `AutoPark` is not found

`AutoPark` is in version `v0.3.0` (released December 21, 2026). If Android Studio cannot find it, the download probably failed — see "The library will not download" above — or you installed only the `:core` part, which does not include `AutoPark`. Install `:ftc` instead. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}).

Still stuck? Go back to the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) and check each step in order.

## `Log.setSink` will not resolve, or nothing logs

In `v0.3.0` the `Log` wrapper is gone: FtcAutoPark logs directly
through FTCUtils' `Logger` under `AutoParkLogType.AUTOPARK`.
Warnings show with zero setup (in whatever FTCUtils sink you have
attached); debug plan summaries need
`Logger.enableType(AutoParkLogType.AUTOPARK)`. See
[Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}).

Next, see what changed in each version: [Changelog]({{ '/docs/ftc-auto-park/changelog/' | relative_url }}).
