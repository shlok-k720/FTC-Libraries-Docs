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
