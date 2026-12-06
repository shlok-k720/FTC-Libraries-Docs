---
layout: page
library: ftc-auto-park
topic: robot-dimensions
permalink: /docs/ftc-auto-park/robot-dimensions/
title: Robot dimensions
description: Measure the footprint used for route clearance.
---

Set `RobotConfig` width and length in inches. Both default to 18; measure your robot instead of relying on the defaults. The park algorithms use half the footprint's diagonal plus their clearance setting when growing obstacles. The leave algorithm uses half-width and half-length against the field's axes.

Test with the footprint you expect during the move. A fixed rectangular footprint does not account for a mechanism extending into the route, or for localization and follower error.
