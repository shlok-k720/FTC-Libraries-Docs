---
layout: page
library: behavior-architectures
topic: architecture-manager
permalink: /docs/behavior-architectures/architecture-manager/
title: Run everything together
description: One manager runs your state machines, commands, and behavior trees.
---

So far, each tool needed its own call every loop: `update()` for a state machine, `execute()` for commands, `tick()` for a tree. The manager does all of that for you. You build your routines on the manager, start it once, and call one method every loop.

Use the manager if you use more than one tool, or if you do not want to keep track of the loop calls yourself.

## Step 1: Make the manager

Add this where you set up your OpMode:

```java
ArchitectureManager manager = new ArchitectureManager();
```

## Step 2: Build your routines on it

For example, a short routine made of commands:

```java
manager.commands(b -> b
        .runOnce(() -> intake.start(), "intake")
        .waitMs(500)
        .runOnce(() -> shooter.fire(), "shooter"));
```

This starts the intake, waits half a second, then fires. The commands are scheduled right away and start running on the first loop after the OpMode starts.

You can also schedule a command you already made:

```java
manager.schedule(Commands.runOnce(() -> shooter.fire(), "shooter"));
```

State machines and behavior trees are built on the manager the same way, with `manager.stateMachine(...)` and `manager.tree(...)`. The manager runs them for you.

## Step 3: Start it once, then call it every loop

When your OpMode starts:

```java
manager.startAll();
```

Then, once per loop:

```java
manager.tickAll();
```

That one call runs every tree, every state machine, and every command. Do not also update them yourself, or they will run twice per loop.

State machines do not start by themselves. If you forget `startAll()`, your machine does nothing and looks finished right away. Trees start on their own the first time `tickAll()` runs.

## Share values between routines

Routines built on the same manager share one blackboard: a shared place to store values by name. One routine stores a value, another reads it:

```java
manager.blackboard().set("target", "backdrop");
String target = manager.blackboard().get("target", String.class);
```

Agree on one name and one type for each value, and let only one routine write each value. If two routines write the same name, they will overwrite each other.

## Stop everything

```java
manager.cancelAllCommands();
```

This cancels every command scheduled through the manager. Their cleanup code runs, so motors get stopped.

## The shortcut OpMode

If you want the loop wiring done for you, extend `ArchitecturalOpMode` instead of `LinearOpMode`. Put your hardware setup in `onInit()`, build your routines in `build(manager)`, and the base class starts the manager and calls `tickAll()` every loop for you.

Two rules if you use it:

- Do not call `tickAll()` yourself. It already runs once per loop.
- If you write your own `onStop()`, call `super.onStop()` inside it. That is what stops your routines when the OpMode ends.

If you would rather keep your own OpMode as it is, use the manager directly, as shown above. Both ways work.

## Common mistake

Routines running twice as fast as expected, or a wait lasting half as long, means something is being run in two places: `tickAll()` in your loop plus your own `update()` or `execute()` call, or `tickAll()` inside `ArchitecturalOpMode`, which already calls it. Pick one place and remove the other.

Next, if something still does not work, check the common problems: [Troubleshooting]({{ '/docs/behavior-architectures/troubleshooting/' | relative_url }}).
