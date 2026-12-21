---
layout: page
library: behavior-architectures
topic: goap
permalink: /docs/behavior-architectures/goap/
title: GOAP
description: Autos that plan their own steps and replan when things change.
---

GOAP stands for Goal-Oriented Action Planning. Instead of writing an auto as a fixed list of steps, you describe actions: what each action needs, what it changes, and what it costs. The library searches for the cheapest list of actions that reaches your goal. If the world changes while it runs — a shot misses, a ball is not where you expected — it plans again.

## Step 1: Name the facts

A fact is one piece of world state, like "we are holding a ball". Facts are typed objects, defined next to your robot code:

{% capture java_code %}
import com.rmsftc.goap.core.Fact;

static final Fact<Boolean> HAS_BALL = Fact.flag("hasBall");
static final Fact<Boolean> AT_SPEED = Fact.flag("atSpeed");
static final Fact<Integer> SCORED = Fact.of(0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.goap.core.Fact

val HAS_BALL = Fact.flag("hasBall")
val AT_SPEED = Fact.flag("atSpeed")
val SCORED = Fact.of(0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`Fact.flag("hasBall")` makes a true/false fact with a name. The name is only for reading: when the library prints the world state, you see `{hasBall=true}` instead of a meaningless code, which makes debugging much easier. A flag starts as `false` unless you pass a second value, like `Fact.flag("ready", true)`. For other types, `Fact.of(...)` takes the default value, used when nobody has set the fact yet.

## Step 2: Describe the actions

{% capture java_code %}
GoapAction collect = GoapAction.named("collect")
        .requires(HAS_BALL, false)
        .effect(HAS_BALL, true)
        .cost(3)
        .perform(() -> intake.collect())
        .doneWhen(() -> intake.hasBall())
        .build();

GoapAction shoot = GoapAction.named("shoot")
        .requires(HAS_BALL, true)
        .requires(AT_SPEED, true)
        .effect(SCORED, 1)
        .cost(1)
        .perform(() -> feeder.feed())
        .build();
{% endcapture %}
{% capture kotlin_code %}
val collect = GoapAction.named("collect")
    .requires(HAS_BALL, false)
    .effect(HAS_BALL, true)
    .cost(3.0)
    .perform { intake.collect() }
    .doneWhen { intake.hasBall() }
    .build()

val shoot = GoapAction.named("shoot")
    .requires(HAS_BALL, true)
    .requires(AT_SPEED, true)
    .effect(SCORED, 1)
    .cost(1.0)
    .perform { feeder.feed() }
    .build()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`requires` is what must be true before the action can run. `effect` is what becomes true after it. `cost` is how expensive the action is — the planner prefers cheaper plans, so a nearby ball should cost less than a far one. Cost can also be computed from the world: `.cost(state -> state.get(DISTANCE))`.

## Step 3: Run the agent

The agent needs to sense the real world every loop, and a goal to reach:

{% capture java_code %}
GoapAgent agent = new GoapAgentImpl(
        () -> WorldState.empty()
                .with(HAS_BALL, intake.hasBall())
                .with(AT_SPEED, shooter.atSpeed())
                .with(SCORED, score),
        WorldState.empty().with(SCORED, 1),
        Arrays.asList(collect, spinUp, shoot));

agent(agent);
{% endcapture %}
{% capture kotlin_code %}
val agent = GoapAgentImpl(
    {
        WorldState.empty()
            .with(HAS_BALL, intake.hasBall())
            .with(AT_SPEED, shooter.atSpeed())
            .with(SCORED, score)
    },
    WorldState.empty().with(SCORED, 1),
    listOf(collect, spinUp, shoot))

agent(agent)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Register it with `agent(agent)` in `build()` and the `ArchitecturalOpMode` ticks it every loop. (`GoapAgent` is the interface — the type you declare; `GoapAgentImpl` is the class you construct. If you pass your own planner, its type is `Planner`.) The planner finds collect, then spin up, then shoot on its own. If the shot misses and `SCORED` stays 0, it plans again instead of following a dead script.

You can also give the agent several goals with priorities — for example, scoring normally, but parking becomes the goal when time is almost out:

{% capture java_code %}
GoapGoal park = GoapGoal.named("park", WorldState.empty().with(PARKED, true))
        .priority(10)
        .activeWhen(() -> timeLeft() < 5)
        .build();
{% endcapture %}
{% capture kotlin_code %}
val park = GoapGoal.named("park", WorldState.empty().with(PARKED, true))
    .priority(10.0)
    .activeWhen { timeLeft() < 5 }
    .build()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Cap the total cost

If you measure each action's time and use that as its cost, you can cap the whole plan. A plan that costs more than the cap is rejected — the agent does nothing rather than start something it cannot finish:

{% capture java_code %}
GoapGoal scoreInTime = GoapGoal.named("score", WorldState.empty().with(SCORED, 1))
        .maxCost(30)
        .build();
{% endcapture %}
{% capture kotlin_code %}
val scoreInTime = GoapGoal.named("score", WorldState.empty().with(SCORED, 1))
    .maxCost(30.0)
    .build()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

With costs in seconds, `maxCost(30)` means "only plans that fit in a 30-second autonomous."

## When there is no plan

Sometimes no list of actions reaches the goal — for example, shooting needs a ball, but no action collects one. The agent then does nothing, and `lastPlanResult()` tells you why. It returns a `PlanResult`: `isFound()` says whether a plan was found, and `getExplanation()` gives a sentence naming the problem, including the missing fact.

{% capture java_code %}
if (!agent.lastPlanResult().isFound()) {
    telemetry.addLine(agent.lastPlanResult().getExplanation());
}
{% endcapture %}
{% capture kotlin_code %}
if (!agent.lastPlanResult().isFound) {
    telemetry.addLine(agent.lastPlanResult().explanation)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Check this first when a GOAP auto sits still. The explanation usually points straight at the action or fact you forgot.

Next: [Behavior trees]({{ '/docs/behavior-architectures/behavior-trees/' | relative_url }}), for decisions your robot must keep re-checking every loop.
