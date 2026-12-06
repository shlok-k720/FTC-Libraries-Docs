---
layout: page
library: behavior-architectures
topic: architectural-opmode
permalink: /docs/behavior-architectures/architectural-opmode/
title: ArchitecturalOpMode
description: Use the managed LinearOpMode lifecycle instead of a second update loop.
---

`ArchitecturalOpMode` owns its `runOpMode()` implementation. Override `onInit()` for hardware setup, `build(ArchitectureManager)` for routine construction, and `onLoop()` for work outside the registered architectures.

Test initialization, starting, and early stop with a passive routine first. If you do not want the base class to own the lifecycle, use [ArchitectureManager]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}) from your existing OpMode instead.

## The shortcut

If you want the loop wiring done for you, extend `ArchitecturalOpMode` instead of `LinearOpMode`. Set up hardware in `onInit()`, build your architectures in `build(manager)`, and the base class runs the rest:

```java
@Autonomous
public class MyAuto extends ArchitecturalOpMode {
    @Override
    protected void onInit() {
        // hardware setup: motors, servos, sensors
    }

    @Override
    protected void build(ArchitectureManager manager) {
        manager.tree(b -> b.action("score", () -> NodeStatus.SUCCESS));
        manager.commands(b -> b
                .runOnce(() -> intake.start(), "intake")
                .waitMs(500)
                .runOnce(() -> shooter.fire(), "shooter"));
    }
}
```

The OpMode exposes its manager as a `protected final` field, `manager`, so hooks and helpers can use it directly.

## The lifecycle is fixed

`runOpMode()` is final, so subclasses use the hooks instead of overriding it:

| Hook | When it runs |
| --- | --- |
| `onInit()` | Hardware setup, once, before `build()`. The default does nothing. |
| `build(ArchitectureManager manager)` | Build trees, machines, and commands on the manager, once, after `onInit()` and before `waitForStart()`. The default does nothing. |
| `onLoop()` | Extra work once per loop, after the manager ticks everything. The default does nothing. Telemetry is updated automatically after it returns. |
| `onStop()` | Cleanup when the OpMode stops. The base implementation aborts every managed tree/machine and cancels every scheduled command (`manager.invalidateAll()`), so overrides must call `super.onStop()`. |

In order, `runOpMode()` calls `onInit()`, then `build(manager)`, then `waitForStart()`, then `manager.startAll()`, then loops `manager.tickAll()` (plus `onLoop()` and a telemetry update) while the OpMode is active, and calls `onStop()` at the end.

Two consequences worth knowing:

- **The manager's scheduler is not gated on OpMode state here.** Nothing runs before `start()` because `tickAll()` only runs inside the loop, and `onStop()` invalidates everything when the OpMode ends.
- **Commands built in `build()` with `manager.commands(...)` are scheduled immediately** and start running on the first loop tick.

## Ending the run early

Call `interrupt()` to abort everything and end the run early — for example from a command or a case that detects a fault. It calls `manager.invalidateAll()` and then `requestOpModeStop()`. The loop half of `runOpMode()` is split out as a package-private `runLoop(active)` so unit tests can drive the lifecycle without a real OpMode start.

## Pitfalls

- **Do not override `runOpMode()`.** It is final; the compiler will stop you. Put setup in `onInit()`, routines in `build()`, per-loop extras in `onLoop()`, and cleanup in `onStop()` (calling `super.onStop()`).
- **Do not call `tickAll()` yourself as well.** The base class already ticks the manager once per loop; a second call runs everything twice.
- **An `onStop()` override that forgets `super.onStop()` leaks running work.** The base implementation is what aborts the trees and machines and cancels the scheduled commands.
