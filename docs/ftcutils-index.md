---
layout: page
library: ftcutils
topic: index
permalink: /docs/ftcutils/
title: FTCUtils
description: Small helpers for math, control, motors, and telemetry.
---

FTCUtils is a box of small helpers for robot code. It does not run your robot for you. You pick the helper you need and call it from your own code.

Here is what is in the box:

- **Math** — keep a number in a range, find the shortest turn to a heading, average sensor readings, convert inches to meters.
- **Filters** — smooth a jumpy sensor reading so it stops bouncing around.
- **Controllers** — work out how much power to give a motor to reach a target speed or position. A controller that does this is often called a PID controller.
- **Motors, servos, and drive** — run a motor or servo by power, speed, or position, or all four mecanum or swerve wheels together, with a limit on how fast the power can change.
- **Shared values** — store a value in one place so different parts of your code can read it.
- **Tunable values** — numbers, like PID gains, that you can change while the code is running.
- **Menus** — ask the driver questions before autonomous starts, like "Red or Blue?"
- **Storage** — save a setting so it is still there next time the robot turns on.
- **Logging** — print messages you can read later to see what the robot did.
- **Daemons and timing** — run small pieces of code every loop, and measure how long your loop takes.

## Where to start

1. [Install FTCUtils]({{ '/docs/ftcutils/installation/' | relative_url }}) — add version `v0.3.0` to your project.
2. [Quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}) — run one small example to check it works.

After that, open the page for the helper you need from the sidebar. Each page explains one helper, step by step.
