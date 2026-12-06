---
layout: page
library: ftcutils
topic: motors-and-drive
permalink: /docs/ftcutils/motors-and-drive/
title: Motors and mecanum drive
description: Distinguish setting a drive demand from applying it.
---

`SmartMotor.setPower` sets the target. `update(dtSeconds)` applies the rate-limited output; call it with elapsed seconds, not milliseconds. `MecanumDrive` uses four smart motors and similarly needs an update step.

Verify wheel order, directions, and robot-centric movement before enabling field-centric inputs. Check the heading origin and sign separately; `v0.1.3` corrected the field-centric rotation.
