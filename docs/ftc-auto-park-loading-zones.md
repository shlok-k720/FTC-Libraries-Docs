---
layout: page
library: ftc-auto-park
topic: loading-zones
permalink: /docs/ftc-auto-park/loading-zones/
title: Loading-zone targets
description: Derive a parking target from a zone on the current default branch.
---

`ParkZone` and its FTC facade helpers are documented as **unreleased**. The zone is an axis-aligned rectangle; `parkTarget` computes a target from the boundary inward, accounting for body extent and the requested inset. The target is capped at the zone center and constrained by the field.

A robot already overlapping the zone is handled as a separate case, not as an ordinary target calculation. Confirm which API you're using before choosing how to handle it: the core method throws `IllegalStateException`, and the facade translates that condition to `NoRouteException`.
