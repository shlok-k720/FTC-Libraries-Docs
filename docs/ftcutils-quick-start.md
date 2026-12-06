---
layout: page
library: ftcutils
topic: quick-start
permalink: /docs/ftcutils/quick-start/
title: Quick start
description: Verify your dependency with a calculation before adding hardware.
---

Run a pure calculation first. This example can go in a JVM test or in TeamCode code using `core` or `ftc`.

```java
import com.rmsftc.utils.math.MathUtils;

class HeadingCheck {
    static double error() {
        return MathUtils.angleErrorDegrees(5.0, 355.0);
    }
}
```

The result should be `10.0`, not `-350.0`. A failure to resolve the import is a dependency setup problem, not a robot configuration problem. Once it builds, try a [filter]({{ '/docs/ftcutils/filters/' | relative_url }}) on recorded samples before using it in an OpMode.
