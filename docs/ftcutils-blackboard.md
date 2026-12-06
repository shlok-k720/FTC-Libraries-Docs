---
layout: page
library: ftcutils
topic: blackboard
permalink: /docs/ftcutils/blackboard/
title: Blackboard
description: Share typed values and subscribe to changes across components.
---

Give components that intentionally share data the same `Blackboard` instance. Use one value type per key and prefer an explicit default when absence is normal.

```java
import com.rmsftc.utils.blackboard.Blackboard;

Blackboard board = new Blackboard();
board.set("ready", true);
boolean ready = board.getOrDefault("ready", Boolean.class, false);
```

Deregister callbacks when the component that owns them is discarded. Use `removeValue` rather than `remove` if you need to clear a value without removing its callbacks.
