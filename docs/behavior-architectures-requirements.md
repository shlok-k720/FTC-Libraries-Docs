---
layout: page
library: behavior-architectures
topic: requirements
permalink: /docs/behavior-architectures/requirements/
title: Requirements and conflicts
description: Make competing commands agree on which mechanism they own.
---

In `cmdlib`, a requirement is a token: often the mechanism object or a shared key. Reuse the exact token across every command that needs the mechanism. Reserving two different tokens for the same mechanism allows both commands to run.

The scheduler compares priority first. Higher priority can interrupt lower priority; equal priority uses the running command's interruption policy. A command configured to queue when blocked can be retried. Test which action wins and what the losing action does on interruption.
