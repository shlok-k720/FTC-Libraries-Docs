---
layout: page
library: ftcutils
topic: troubleshooting
permalink: /docs/ftcutils/troubleshooting/
title: Troubleshooting
description: Diagnose unresolved artifacts, missing geometry classes, and loop timing.
---

| Symptom | Check |
| --- | --- |
| Gradle cannot find the artifact | Verify the tag, artifact name, and [JitPack build](https://jitpack.io/#shlok-k720/FTCUtils). |
| Sloth fails to resolve | Add Dairy Foundation to the dependency repositories used by Gradle. |
| Pedro types fail to load | Verify the consumer supplies compatible Pedro core; FTCUtils does not bundle it. |
| Drive demand has no effect | Confirm the wrapper is updated and `dtSeconds` is in seconds. |
| A filter lags or starts with old data | Review window size and whether its state is reset at the start of each run. |
