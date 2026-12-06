---
layout: page
library: ftc-auto-park
topic: troubleshooting
permalink: /docs/ftc-auto-park/troubleshooting/
title: Troubleshooting
description: Diagnose publication failures, no-route results, and coordinate mismatches.
---

| Symptom | Check first |
| --- | --- |
| Gradle cannot resolve the artifact | Verify an actual tag and successful JitPack build; see [installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}). |
| A park path is empty | Inspect the exact endpoints, inflated obstacles, bounds, and coordinate frame. |
| A leave request returns only the start | Check the footprint's distance from the wall; it may already be clear. |
| A follow route skips targets | Inspect `getUnvisitedTargets()` before passing the route to Pedro. |
| Robot motion is inconsistent with a plotted route | Compare localizer axes, heading units, and follower configuration against the planner inputs. |
