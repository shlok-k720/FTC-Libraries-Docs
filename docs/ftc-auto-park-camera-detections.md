---
layout: page
library: ftc-auto-park
topic: camera-detections
permalink: /docs/ftc-auto-park/camera-detections/
title: Routing from camera detections
description: Calibrate target estimates before treating detections as field positions.
---

`IntakeBallPath` estimates positions from detections and camera mounting parameters. Use it for camera input; use [known-target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) when a different system already supplies field coordinates.

Measure camera height, pitch, and lens offset. Place targets at known distances and compare estimates before planning from them. The default tuning values are starting points, not a calibration for your robot. See the upstream [planner notes](https://github.com/shlok-k720/FtcAutoPark/tree/main/core/src/main/java/com/rmsftc/autopark/follow) for remaining calibration work.
