---
layout: page
library: ftcutils
topic: configuration
permalink: /docs/ftcutils/configuration/
title: Configuration and variables
description: Keep defaults, validation, and live tuning values separate.
---

The `config` framework (`com.rmsftc.utils.config`, `com.rmsftc.utils.config.vars`) separates three things: a configuration's **defaults**, project-specific **overrides**, and the **live values** code reads at runtime. It is ported from the FTChimera team's vars system.

## `Configuration` — defaults, then overrides

`Configuration<T>` is abstract; `IConfiguration` is its interface and `Configurator<T>` is a functional interface with one method, `configure(T t)`. The flow is fixed: constructing a configuration runs `defaults()` first, then the configurator, so overrides always win over defaults.

```java
import com.rmsftc.utils.control.LimiterConfig;

LimiterConfig config = new LimiterConfig(c -> {
    c.maxRate.set(2.0);
    c.maxOutput.set(0.8);
});
```

Apply project-specific overrides through a `Configurator` after a configuration's defaults are established. `LimiterConfig` and `PidConfig` are the two built-in configurations — see [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}). To write your own, extend `Configuration<YourConfig>` and assign your fields in `defaults()`.

**Pitfall: assign fields in `defaults()`, not at declaration.** `defaults()` runs from the superclass constructor, before field initializers run — declaring a field with an initializer would leave it `null` when `defaults()` executes. Both built-in configs carry this note in their source.

## `Val` and `Var` — read-only and read/write values

`Val<T>` exposes a read-only value or view; `Var<T>` allows writes and can be backed by a provider. Named variables can be grouped in sections and validated.

| Type | Behavior |
| --- | --- |
| `new Val<>(value)` / `new Val<>(getter)` | A read-only value, or a view over a `ValGetter<T>` (a `Supplier<T>`). |
| `new Var<>(value)` | A variable that owns its value. `get()` / `set(value)`. |
| `new Var<>(provider)` | A variable delegating to a `VarProvider<T>` — `get()` and `set()` read and write through it, so the variable is another name for the same underlying value (for example, a field on a mechanism or a dashboard-tunable value). |
| `new Var<>("Name", value, validators...)` | A named variable. The name becomes the dashboard section name (category `"Variables"`), and the variable registers itself in `Variables`. |
| `new Var<>("Name", provider, validators...)` | Named and provider-backed. |

```java
import com.rmsftc.utils.config.vars.Var;
import com.rmsftc.utils.config.vars.Validator;

Var<Double> kP = new Var<>(0.1);
kP.set(0.15);
double gain = kP.get();

Var<Double> maxSpeed = new Var<>("Max speed", 0.8, Validator.inRange(0.0, 1.0));
```

### Validation and locking

`Var.set()` enforces the mutability lock first, then the validators. The **initial value is not validated** — only later `set()` calls are checked against the validators. A failed validation throws `IllegalArgumentException` listing every validator that failed.

Built-in `Validator` factories: `positive()`, `nonnegative()`, `negative()`, `nonpositive()`, `nonZero()`, `nonnull()`, and `inRange(min, max)` (all `Double` except `nonnull()`, which is generic). `Validator` is a functional interface, so any `v -> boolean` lambda works.

`makeFinal()` locks a variable — `set()` throws `IllegalStateException` until `makeMutable()` unlocks it; `isMutable()` reports the state. Use a live variable for a setting you deliberately want to change while code is running. For settings that must not change mid-run, snapshot the value at initialization — or lock the variable with `makeFinal()`.

### Temporary overrides with `Modifier`

```java
Modifier<Double> slow = maxSpeed.at(0.4); // temporary override, revertible
slow.apply();   // maxSpeed is now 0.4
slow.revert();  // back to the value it had when at() was called
```

`Var.at(value)` creates a `Modifier` and registers it in `Variables`. `apply()` sets the variable to the override value; `revert()` restores the value the variable had when the modifier was created. `getOriginal()` / `getValue()` / `applied()` / `getVar()` inspect it.

## `Variables` — the global registry

Every named `Var` registers itself in `Variables` on construction, and every `Modifier` created by `at()` registers there too. Unnamed variables are not registered. The `variables` and `modifiers` sets are synchronized, because variables are usually created on one thread and read from another (an OpMode, a dashboard callback). `Variables.finalizeVariable(var)` disposes of a variable: it clears its modifiers, nulls and locks it, and removes it from the registry.

There is **no dashboard registration in this library**: the `ftc` module's `DashboardVars` was deleted, so named variables do not appear on FTC Dashboard by themselves. Consumers that need dashboard upload provide their own — the `Section` (category + name, e.g. category `"Variables"`, or `"Modifiers"` for modifier sections) is the hook to build that on.

## Kotlin helpers

`com.rmsftc.utils.config.vars.kt.Types` adds typed aliases — `DoubleVar`, `IntVar`, `StrVar`, `BoolVar` (all aliases for `Var<Double>`, `Var<Int>`, and so on) — and named factories `DoubleVar(name, value)`, `IntVar(name, value)`, `StrVar(name, value)`, `BoolVar(name, value)`. There is no `PosVar`: this library has no `Pose2d` type.

Test defaults and rejected inputs separately from robot hardware — defaults, validation, and modifiers are all pure JVM behavior, so a unit test covers them without a robot.
