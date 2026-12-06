---
layout: page
library: ftcutils
topic: storage
permalink: /docs/ftcutils/storage/
title: Persistent storage
description: Save settings between runs with typed defaults.
---

`Storage` uses Android preferences. Keep stable keys and pass a default when a value has never been written. Use the typed getters for primitives or supply a `Value<T>` formatter/parser for custom values.

```java
import com.rmsftc.utils.ftc.utils.Storage;

// Inside an OpMode with hardwareMap available:
Storage storage = new Storage(hardwareMap);
boolean practiceMode = storage.getBoolean("practice_mode", false);
```

Test first-run defaults and retained values separately. Do not store transient match state that should reset on every initialization.
