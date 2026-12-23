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

## Step 1: Start the dashboard when the robot app starts

The dashboard server — the part that answers the browser — should
not be started from inside an OpMode. Started there, it is only
reachable while that OpMode runs.

Start it once, when the robot controller app starts, with an
`@OnCreateEventLoop` method. That annotation (a label on a method)
tells the FTC SDK to call the method as the app starts, before any
OpMode is chosen. The [Dashboard page]({{ '/docs/ftcutils/dashboard/' | relative_url }})
shows the whole thing: a small `DashboardStartup` class whose method
runs `UtilDashboard.create().addDefaultPages().start()`. Add that
class once and the dashboard is simply always up at
`http://<robot-ip>:20373/` while the app runs.

Do not call `enableDashboard()` in `init()` for this. That call
creates a brand-new dashboard and starts its server from inside the
OpMode, which replaces the always-on one from `DashboardStartup`
and ties the page's life to that one OpMode run.

## Step 2: Add the inspector page from your OpMode

The server starts once, but the inspector page is added per OpMode,
because it has to show *this* OpMode's schedulers, machines, trees,
and agents. If your OpMode extends `ArchitecturalOpMode`,
`inspector()` hands you an inspector already wired to all of those.
In `init()`, add its page to the already-running shared dashboard —
`UtilDashboard.getInstance()` means "the dashboard that is already
running":

{% capture java_code %}
import com.rmsftc.ftc.inspect.InspectorPage;
import com.rmsftc.utils.ftc.dashboard.UtilDashboard;

// in init(), in an ArchitecturalOpMode:
UtilDashboard.getInstance().addPage(new InspectorPage(inspector()));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.ftc.inspect.addInspectorPage
import com.rmsftc.utils.ftc.dashboard.UtilDashboard

// in init(), in an ArchitecturalOpMode:
UtilDashboard.getInstance().addInspectorPage(inspector())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Open `http://<robot-ip>:20373/inspector` in a browser on the same
network. The next OpMode that adds its inspector page replaces this
one at the same address, so the page always shows the OpMode you
most recently ran `init()`. The server itself is never restarted.

## Step 3: Watch blackboard keys and your own values

The blackboard cannot list its own keys, so the inspector shows **watched keys only** — name the keys you want to see. The page says so instead of pretending the board is empty. You can also watch any value of your own.

{% capture java_code %}
inspector().watchBlackboard("shared", blackboard(), "pose", "hasPollen");
{% endcapture %}
{% capture kotlin_code %}
inspector().watchBlackboard("shared", blackboard(), "pose", "hasPollen")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Without `ArchitecturalOpMode`

Build an inspector yourself and add its page to the shared dashboard (started once at app start, as in Step 1 — adding a page does not start the server). `Inspector.defaults()` covers the shared instances; `Inspector.create()` starts empty so you register exactly what you use. Register during init — registration is not thread-safe, but snapshots are meant to be taken from the dashboard thread while your loop ticks.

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
import com.rmsftc.utils.ftc.dashboard.UtilDashboard

val inspector = inspector {
    cmd1Scheduler(myScheduler)
    stateMachine("intake", intakeMachine)
    tree("auto", autoTree)
    agent("planner", goapAgent)
    watchValue("battery") { batteryVoltage }
}
UtilDashboard.getInstance().addInspectorPage(inspector)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Snapshots in your own code

Every architecture can snapshot itself without the page: `Scheduler.snapshot()` (cmd1 and cmd2 — running, queued, and suspended commands, requirement holders, conflicts; cmd2 adds stream values and subsystems), `StateMachine.snapshot()`, `BehaviorNode.snapshot()`, `DataflowRuntime.snapshot()`, `ActorSystem.snapshot()` / `Actor.snapshot()` (mailbox counts, supervision, dead letters), and `GoapAgent.snapshot()` (goal, plan, replans, and the planner's explanation). Snapshots are plain copies, safe to take from another thread, handy for telemetry and tests. If one section throws mid-tick, the snapshot reports that section's error instead of failing the whole thing.
