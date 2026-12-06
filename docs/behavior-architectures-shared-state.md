---
layout: page
library: behavior-architectures
topic: shared-state
permalink: /docs/behavior-architectures/shared-state/
title: Shared state and telemetry
description: Pass information between routines without sharing control of a mechanism.
---

Managed commands, machines, and trees use a shared FTCUtils blackboard. Agree on key and value types, choose a writer for each key, and use typed reads with a known default for initialization.

Use manager telemetry to inspect lifecycle events. If callbacks stop after resetting a value, check whether the reset also removed the registrations. See [FTCUtils Blackboard]({{ '/docs/ftcutils/blackboard/' | relative_url }}) for the difference between clearing a value and removing a key's subscriptions.
