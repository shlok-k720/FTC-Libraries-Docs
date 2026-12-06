---
layout: page
library: ftcutils
topic: configuration
permalink: /docs/ftcutils/configuration/
title: Configuration and variables
description: Keep defaults, validation, and live tuning values separate.
---

Apply project-specific overrides through a `Configurator` after a configuration's defaults are established. `Val<T>` exposes a read-only value or view; `Var<T>` allows writes and can be backed by a provider. Named variables can be grouped in sections and validated.

Use a live variable for a setting you deliberately want to change while code is running. For settings that must not change mid-run, snapshot the value at initialization. Test defaults and rejected inputs separately from robot hardware.
