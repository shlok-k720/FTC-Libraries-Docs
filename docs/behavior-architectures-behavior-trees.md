---
layout: page
library: behavior-architectures
topic: behavior-trees
permalink: /docs/behavior-architectures/behavior-trees/
title: Behavior trees
description: Let your robot keep checking a list of choices, from most important to least.
---

A behavior tree is a list of choices your robot checks from the top, once per loop. The first choice that can run, runs. For example: "if a ball is ready, shoot; otherwise, keep intaking." Because the list is checked again every loop, a more important choice can take over as soon as it becomes possible.

Use a behavior tree when the decision is the hard part. If your robot just does steps in a fixed order, a [state machine]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}) is simpler.

## The three answers

Every part of a tree, called a node, gives one of three answers each loop:

- `RUNNING` — "I am still working. Ask me again next loop."
- `SUCCESS` — "I did it."
- `FAILURE` — "I could not do it. Try something else."

Do not answer `SUCCESS` just because work started. If a motor is still moving toward its target, the answer is `RUNNING` until it gets there.

## Build a small tree

The easiest way is through the manager, which also runs the tree for you every loop. See [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}) for setting up the manager.

Here is a small tree:

{% capture java_code %}
import com.rmsftc.bttree.NodeStatus;
import com.rmsftc.bttree.nodes.ReactiveSelectorNode;
import com.rmsftc.utils.blackboard.Blackboard;
import com.rmsftc.ftc.Trees;

Blackboard blackboard = new Blackboard();

ReactiveSelectorNode tree = Trees.JavaBuilder.rootTree(blackboard, b -> b
        .sequence("score preload", s -> s
                .condition("has target", () -> blackboard.has("target"))
                .action("drive to target",
                        () -> drivetrain.beginDrive(),
                        () -> drivetrain.atTarget()
                                ? NodeStatus.SUCCESS : NodeStatus.RUNNING,
                        () -> drivetrain.stop())));

// In the OpMode loop:
tree.tick();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.utils.blackboard.Blackboard
import com.rmsftc.ftc.Trees

val blackboard = Blackboard()

val tree = Trees.KotlinBuilder.rootTree(blackboard) {
    sequence("score preload") {
        condition("has target") { blackboard.has("target") }
        action(
            name = "drive to target",
            start = { drivetrain.beginDrive() },
            tick = {
                if (drivetrain.atTarget()) NodeStatus.SUCCESS else NodeStatus.RUNNING
            },
            end = { drivetrain.stop() }
        )
    }
}

// In the OpMode loop:
tree.tick()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Read it top to bottom:

1. `sequence` means "do these in order." If any part fails, the sequence fails and the rest do not run.
2. `condition` is a yes-or-no test. Here it checks whether a target has been stored. If there is no target, the sequence fails right away and the robot does not drive.
3. `action` is work that takes time. `start` runs once when the action begins. `tick` runs once per loop and answers `RUNNING` until the robot arrives, then `SUCCESS`. `end` runs when the action finishes or is stopped, so the drivetrain stops either way.

The blackboard in this example is a shared place to store values. One part of your code stores a value with a name, like `"target"`, and another part reads it later.

If the manager runs your tree, do not also call `tree.tick()` yourself. The tree would run twice per loop.

## The common node types

- `condition("name") { ... }` — a yes-or-no test. It never moves a mechanism. It only checks.
- `action(name, start, tick, end)` — work that takes time, as above. Always stop motors in `end`, not only when the work succeeds, because a more important branch can stop this action early.
- `sequence("name") { ... }` — do the children in order. Stop and fail if any child fails.
- `selector("name") { ... }` — try the children in order, most important first, and re-check from the top every loop. If a more important child becomes possible while a less important one is running, the running one is stopped and the important one takes over.
- `fallback("name") { ... }` — like a selector, but once a child is running, it keeps running. A more important child becoming possible does not interrupt it.
- `parallel("name", policy) { ... }` — run the children at the same time. The policy says what counts as success. For example, succeed only if every child succeeds, or succeed if any one child succeeds. One child that keeps answering `RUNNING` holds the whole parallel node at `RUNNING`, so give stuck work a time limit.
- `retry("name", attempts) { ... }` — if the child fails, try again, up to the number of attempts you give.
- `repeat("name", times) { ... }` — run the child again each time it succeeds, until it has succeeded the number of times you give. One failure ends it.
- `inverter("name") { ... }` — flip the answer: success becomes failure, and failure becomes success.
- `succeeder("name") { ... }` — turn failure into success. Do not put this around a check that must pass, or your robot will carry on as if the check passed when it did not.

Each of these wraps the nodes inside its block. A `retry`, `repeat`, `inverter`, or `succeeder` wraps exactly one node. If you need to wrap several, put them in a `sequence` first.

## See what your tree is doing

When a tree does not do what you expect, print it:

{% capture java_code %}
tree.toTreeString();
{% endcapture %}
{% capture kotlin_code %}
tree.toTreeString()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

It prints every node's name and its latest answer, one per line. Look for the node that keeps answering `RUNNING`. That is usually where the tree is stuck.

## Common mistake

A tree that never finishes usually has an action that always answers `RUNNING` — for example, waiting for a target the robot never reaches. Print the tree, find that action, and check its condition. Give it a time limit or a way to fail if the goal cannot be reached.

Next, run state machines, commands, and trees together with one manager: [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}).
