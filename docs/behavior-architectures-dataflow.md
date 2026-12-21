---
layout: page
library: behavior-architectures
topic: dataflow
permalink: /docs/behavior-architectures/dataflow/
title: Dataflow
description: Wire sensor values through math, filters, and PID as a graph.
---

Dataflow is for values, not actions. You connect small pieces — a sensor reading, a filter, a table lookup, a PID — and the value flows through them every loop.

Use it when the math between a sensor and a motor gets complicated. For example: read the distance to the goal, look up the shooter speed for that distance, smooth it, and check if the shooter has reached it.

## Step 1: Build the graph

{% capture java_code %}
import com.rmsftc.dataflow.BooleanNode;
import com.rmsftc.dataflow.DoubleNode;
import com.rmsftc.dataflow.Nodes;

DoubleNode distance = Nodes.doubleSource(() -> vision.distanceToGoal());
DoubleNode targetSpeed = distance.mapDouble(d -> shotTable.speedFor(d));
DoubleNode smoothSpeed = targetSpeed.lowPass(0.3);
BooleanNode ready = Nodes.doubleSource(() -> shooter.getVelocity())
        .within(smoothSpeed, 50)
        .debounce(100);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.dataflow.Nodes

val distance = Nodes.doubleSource { vision.distanceToGoal() }
val targetSpeed = distance.mapDouble { shotTable.speedFor(it) }
val smoothSpeed = targetSpeed.lowPass(0.3)
val ready = Nodes.doubleSource { shooter.velocity }
    .within(smoothSpeed, 50.0)
    .debounce(100L)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Each piece is a node. `lowPass` smooths a jumpy value. `within` is true when two values are close. `debounce` waits until a value stays true for a while, so one lucky reading does not count.

Nodes also do plain arithmetic with a fixed number: `power.plus(0.1)`, `distance.div(12.0)`, and so on. Whole-number nodes (`IntNode`, `LongNode`) work the same way, and `BooleanNode.all(...)` / `any(...)` combine true/false nodes.

## Step 2: Read it every loop

{% capture java_code %}
Dataflow.tick();
shooter.setTargetSpeed(smoothSpeed.getAsDouble());
if (ready.getAsBoolean()) {
    telemetry.addData("Shooter", "ready");
}
{% endcapture %}
{% capture kotlin_code %}
Dataflow.tick()
shooter.setTargetSpeed(smoothSpeed.asDouble)
if (ready.asBoolean) {
    telemetry.addData("Shooter", "ready")
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A node only computes when you read it, and only once per tick. If you use `ArchitecturalOpMode`, it ticks dataflow for you. (The shared runtime is `DataflowRuntime.getInstance()`; replace it before building nodes with `DataflowRuntime.setInstance(...)`. Construct a `DataflowRuntimeImpl` directly only for isolation, like tests.)

## Step 3: Reset between OpModes

Filters and PID nodes remember old values. Clear them when a new OpMode starts:

{% capture java_code %}
Dataflow.reset();
{% endcapture %}
{% capture kotlin_code %}
Dataflow.reset()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The OpMode does this for you in `invalidateAll()` and `resetAll()` — and note the blackboard is cleared on reset too, so values do not persist across OpModes.

Next: [Actors]({{ '/docs/behavior-architectures/actors/' | relative_url }}).
