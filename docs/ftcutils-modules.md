---
layout: page
library: ftcutils
topic: modules
permalink: /docs/ftcutils/modules/
title: Modules
description: Choose between pure JVM utilities, telemetry, and Android integration.
---

| Artifact | Use it for | Runs without Android? |
| --- | --- | --- |
| `core` | Math, filters, controllers, configuration, shared state, and clocks | Yes |
| `telemetry` | Log sinks, menus, and output formatting | Yes |
| `ftc` | Motors, drivetrain, FTC telemetry, storage, and daemon hooks | No |

`ftc` exposes both `core` and `telemetry`; do not add them again just to use their APIs. Pedro-backed geometry in `core` is a special case: Pedro is a compile-only dependency, so consumers of those types must supply it.
