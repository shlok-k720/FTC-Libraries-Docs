---
layout: page
library: behavior-architectures
topic: index
permalink: /docs/behavior-architectures/
title: BehaviorArchitectures
description: Organize robot actions with state machines, commands, and behavior trees.
---

BehaviorArchitectures helps you organize what your robot does. Instead of one long list of if-statements in your loop, you describe your robot's actions as steps, and the library runs them in order.

It gives you several tools. You can use one of them, or all of them together:

- **State machines** — your robot is always in one step at a time, like `INTAKE`, then `SHOOT`, then `PARK`. When a step is done, it moves to the next one. Start here if you are new.
- **Commands** — small actions you can combine. Run two actions at the same time, run one after another, or stop one when a condition is met. For example: drive forward while the intake runs, and stop both when a ball is detected.
- **Streams** — values that update every loop, like shooter speed, and actions built from them.
- **Dataflow** — wire sensor values through math, filters, and PID.
- **Actors** — parts of the robot that talk by sending messages.
- **GOAP** — autos that plan their own steps and replan when things change.
- **Behavior trees** — a list of actions the robot checks from the top every loop, like: "if a ball is ready, shoot; otherwise, keep intaking."
- **Live inspector** — watch schedulers, state machines, trees, and agents live in the browser, read-only.

## Where to start

1. [Install the library]({{ '/docs/behavior-architectures/installation/' | relative_url }}) — add version `v1.4.0` to your project.
2. [Run your first state machine]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}) — a two-step example you can run right away.

After that, read about the tool you want to use: [state machines]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}), [commands]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}), or [behavior trees]({{ '/docs/behavior-architectures/behavior-trees/' | relative_url }}).
