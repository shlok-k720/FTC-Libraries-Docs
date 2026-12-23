---
layout: page
library: behavior-architectures
topic: live-inspector
permalink: /docs/behavior-architectures/live-inspector/
title: Live inspector
description: Watch schedulers, state machines, trees, and agents live in the browser — read-only.
---

The live inspector shows what your architectures are doing right now: which commands are running or queued, which state each machine is in, what the behavior tree chose, what the GOAP agent planned. It renders as a page on the UtilDashboard at `/inspector`, updating live while the robot runs.

It is **read-only on purpose**. There are no cancel or restart buttons, taking a snapshot never ticks, schedules, cancels, or messages anything, and the page refuses non-GET API calls with a 405. The dashboard has no password, so a page that can only look is the safe kind to leave up in the pit. (Still check your event's wireless rules before running any dashboard at a competition.)

## Step 1: Turn the dashboard on

If your OpMode extends `ArchitecturalOpMode`, one call does it — `enableDashboard()` now also adds the inspector page, wired to your OpMode's schedulers, machines, trees, and agents. Open `http://<robot-ip>:20373/inspector` in a browser on the same network.

{% capture java_code %}
// in init(), in an ArchitecturalOpMode:
enableDashboard();
{% endcapture %}
{% capture kotlin_code %}
// in init(), in an ArchitecturalOpMode:
enableDashboard()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Watch blackboard keys and your own values

The blackboard cannot list its own keys, so the inspector shows **watched keys only** — name the keys you want to see. The page says so instead of pretending the board is empty. You can also watch any value of your own.

{% capture java_code %}
inspector().watchBlackboard("shared", blackboard(), "pose", "hasPollen");
{% endcapture %}
{% capture kotlin_code %}
inspector().watchBlackboard("shared", blackboard(), "pose", "hasPollen")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Without `ArchitecturalOpMode`

Build an inspector yourself and add its page to your dashboard. `Inspector.defaults()` covers the shared instances; `Inspector.create()` starts empty so you register exactly what you use. Register during init — registration is not thread-safe, but snapshots are meant to be taken from the dashboard thread while your loop ticks.

{% capture java_code %}
import com.rmsftc.ftc.inspect.Inspector;
import com.rmsftc.ftc.inspect.InspectorPage;
import com.rmsftc.utils.ftc.dashboard.UtilDashboard;

Inspector inspector = Inspector.create()
        .cmd1Scheduler(myScheduler)
        .stateMachine("intake", intakeMachine)
        .tree("auto", autoTree)
        .agent("planner", goapAgent)
        .watchValue("battery", () -> batteryVoltage);
UtilDashboard.getInstance().addPage(new InspectorPage(inspector));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.ftc.inspect.addInspectorPage
import com.rmsftc.ftc.inspect.inspector

val inspector = inspector {
    cmd1Scheduler(myScheduler)
    stateMachine("intake", intakeMachine)
    tree("auto", autoTree)
    agent("planner", goapAgent)
    watchValue("battery") { batteryVoltage }
}
dashboard.addInspectorPage(inspector)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Snapshots in your own code

Every architecture can snapshot itself without the page: `Scheduler.snapshot()` (cmd1 and cmd2 — running, queued, and suspended commands, requirement holders, conflicts; cmd2 adds stream values and subsystems), `StateMachine.snapshot()`, `BehaviorNode.snapshot()`, `DataflowRuntime.snapshot()`, `ActorSystem.snapshot()` / `Actor.snapshot()` (mailbox counts, supervision, dead letters), and `GoapAgent.snapshot()` (goal, plan, replans, and the planner's explanation). Snapshots are plain copies, safe to take from another thread, handy for telemetry and tests. If one section throws mid-tick, the snapshot reports that section's error instead of failing the whole thing.
