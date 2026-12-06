---
layout: page
library: behavior-architectures
topic: choosing-an-architecture
permalink: /docs/behavior-architectures/choosing-an-architecture/
title: Choosing an architecture
description: Decide whether a state machine, commands, or a behavior tree fit your robot.
---

| If your problem looks like this | Start with |
| --- | --- |
| An intake has named phases, and you can list when it moves between them. | A [state machine]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}). |
| Multiple actions compete for mechanisms or need to run together. | [Commands]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}) with explicit requirements. |
| Autonomous must reconsider a decision as conditions change. | A [behavior tree]({{ '/docs/behavior-architectures/behavior-trees/' | relative_url }}) with clearly defined statuses. |

Start with one model. If you later mix them, define who updates each behavior and who can operate each mechanism. A shared blackboard carries data, not ownership of hardware.
