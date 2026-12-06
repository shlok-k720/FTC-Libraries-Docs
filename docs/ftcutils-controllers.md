---
layout: page
library: ftcutils
topic: controllers
permalink: /docs/ftcutils/controllers/
title: Controllers and limiters
description: Compute output from a setpoint and measurement, then bound it separately.
---

`Controller.evaluate(setpoint, input)` expects the **measured input**, not a precomputed error. Test that a positive deviation produces the expected correction direction.

```java
import com.rmsftc.utils.control.Controller;

Controller controller = Controller.proportional(0.05);
double effort = controller.evaluate(20.0, 16.0); // 0.2
```

Choose PID or PIDF only if the simpler controller does not meet the task. Use a `Limiter` with `LimiterConfig` for output and rate limits, and reset stateful controllers between separate control runs as appropriate.
