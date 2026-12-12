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
static final Fact<Boolean> HAS_BALL = Fact.of(false);
static final Fact<Boolean> AT_SPEED = Fact.of(false);
static final Fact<Integer> SCORED = Fact.of(0);
{% endcapture %}
{% capture kotlin_code %}
val HAS_BALL = Fact.of(false)
val AT_SPEED = Fact.of(false)
val SCORED = Fact.of(0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The value in `Fact.of(...)` is the default, used when nobody has set the fact yet.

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
GoapAgent agent = new GoapAgent(
        () -> WorldState.empty()
                .with(HAS_BALL, intake.hasBall())
                .with(AT_SPEED, shooter.atSpeed())
                .with(SCORED, score),
        WorldState.empty().with(SCORED, 1),
        Arrays.asList(collect, spinUp, shoot));

manager.agent(agent);
{% endcapture %}
{% capture kotlin_code %}
val agent = GoapAgent(
    {
        WorldState.empty()
            .with(HAS_BALL, intake.hasBall())
            .with(AT_SPEED, shooter.atSpeed())
            .with(SCORED, score)
    },
    WorldState.empty().with(SCORED, 1),
    listOf(collect, spinUp, shoot))

manager.agent(agent)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The manager ticks the agent every loop. The planner finds collect, then spin up, then shoot on its own. If the shot misses and `SCORED` stays 0, it plans again instead of following a dead script.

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

Next: [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}).
