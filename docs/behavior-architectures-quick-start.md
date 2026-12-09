---
layout: page
library: behavior-architectures
topic: quick-start
permalink: /docs/behavior-architectures/quick-start/
title: Run your first state machine
description: Make a two-step state machine and run it.
---

A state machine is a list of steps. Your robot does one step at a time. When a step finishes, it moves to the next step. For example: intake a ball, then shoot it, then park.

This page makes a machine with two steps and runs it. Each step just prints a word, so you can check it works before connecting it to your robot.

## Step 1: Make the machine

Add this code where you set up your OpMode:

```java
import com.rmsftc.fsm.State;
import com.rmsftc.fsm.StateMachine;
import com.rmsftc.fsm.cases.InstantCase;

StateMachine machine = new StateMachine(
        new InstantCase(State.of("INSPECT"), () -> System.out.println("inspect")),
        new InstantCase(State.of("READY"), () -> System.out.println("ready")));
```

Each `InstantCase` is one step. It has a name (`"INSPECT"`, `"READY"`) and something to do. "Instant" means the step does its job once and is immediately done, so the machine moves on to the next step.

## Step 2: Start the machine

Call this once, when your OpMode starts:

```java
machine.start();
```

## Step 3: Update it every loop

Call this once per loop, for as long as the OpMode runs:

```java
machine.update();
```

Each call to `update()` lets the current step run. You must keep calling it — if you stop, the machine stops.

## Check it worked

You should see this printed, in order:

```
inspect
ready
```

After the last step, the machine is finished. You can check that at any time:

```java
machine.isFinished()
```

It returns `true` once every step has run.

## Common mistake

If nothing prints, you probably forgot one of the three steps. The machine does nothing until you call `start()`, and it does not move to the next step until you call `update()`.

Next, learn how to make steps that wait, repeat, or move to a step you choose: [State machines]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}).
