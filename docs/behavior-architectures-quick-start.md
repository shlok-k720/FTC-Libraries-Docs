---
layout: page
library: behavior-architectures
topic: quick-start
permalink: /docs/behavior-architectures/quick-start/
title: Run your first state machine
description: Test two states on the JVM before attaching a mechanism.
---

With the `fsm` artifact or the FTC integration on the classpath, run this example off-robot:

```java
import com.rmsftc.fsm.State;
import com.rmsftc.fsm.StateMachine;
import com.rmsftc.fsm.cases.InstantCase;

class FirstMachine {
    public static void main(String[] args) {
        StateMachine machine = new StateMachine(
                new InstantCase(State.of("INSPECT"), () -> System.out.println("inspect")),
                new InstantCase(State.of("READY"), () -> System.out.println("ready")));
        machine.start();
        for (int tick = 0; tick < 5 && !machine.isFinished(); tick++) {
            machine.update();
        }
        if (!machine.isFinished()) {
            throw new IllegalStateException("The machine did not finish");
        }
    }
}
```

You should see `inspect` followed by `ready`. The bounded loop is for this JVM example only. In an OpMode, call `update()` once per loop rather than running a second loop inside it.

## What just happened

1. `new StateMachine(...)` builds an ordered list of cases. Two cases may not share a `State` — adding a duplicate throws `IllegalArgumentException`.
2. `InstantCase` runs its action once in `onStart()`, then requests a move to the next case. The move is applied at the end of the current tick, after `onExecute()` returns.
3. `machine.start()` enters the first case (`INSPECT`). The first `update()` runs it, applies the requested transition, and enters `READY`, which runs its action and requests a move past the last case.
4. The second `update()` advances past the last case, so the machine stops and `isFinished()` returns `true`.

`isFinished()` also returns `true` before the machine has ever started (it reports "not running"), so check that you called `start()` if a machine looks finished immediately.

## The same machine in Kotlin

The `ftc` module's `StateMachines.KotlinBuilder` (or the top-level `stateMachine { }` DSL) builds the same machine from lambdas, and `ArchitectureManager.stateMachine { }` registers it to be ticked by the manager:

```kotlin
val manager = ArchitectureManager()

val machine = manager.stateMachine {
    case("inspect") {
        onStart { println("inspect") }
        onExecute { transitionToNext() }
    }
    case("ready") {
        onStart { println("ready") }
        onExecute { transitionToNext() }
    }
}

// in start(): manager.startAll()
// in the loop: manager.tickAll()
```

State machines do not start themselves — `startAll()` (or `machine.start()`) must run once before the loop starts ticking them. Trees, by contrast, start on their first tick.

## Next steps

- [State machines]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}) — the full `StateMachine` API: starting from a specific state, stopping, resetting, and the machine clock.
- [Built-in cases]({{ '/docs/behavior-architectures/cases/' | relative_url }}) — `WaitCase`, `WaitUntilCase`, `RunCase`, `StartEndCase`, `PrintCase`, and `CaseBuilder`.
- [ArchitectureManager]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}) — run this machine alongside trees and commands in an OpMode.
