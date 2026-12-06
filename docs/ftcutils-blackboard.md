---
layout: page
library: ftcutils
topic: blackboard
permalink: /docs/ftcutils/blackboard/
title: Blackboard
description: Share typed values and subscribe to changes across components.
---

`Blackboard` (`com.rmsftc.utils.blackboard.Blackboard`) is a shared key-value store with change callbacks — the blackboard pattern for passing state between behavior trees, state machines, and commands without coupling them to each other. Give components that intentionally share data the same `Blackboard` instance. Use one value type per key and prefer an explicit default when absence is normal.

```java
import com.rmsftc.utils.blackboard.Blackboard;

Blackboard board = new Blackboard();
board.set("ready", true);
boolean ready = board.getOrDefault("ready", Boolean.class, false);
```

## Keys

Keys are strings, or enums — an enum key is converted to a stable `declaringClass#NAME` string (the declaring class name plus the constant name, no hash code, no package lookup). Every method has a `String` overload and an `Enum<?>` overload, so this works the same either way:

```java
board.set(Enums.AllianceColor.RED, somePose);   // key: "com.rmsftc.utils.Enums$AllianceColor#RED"
board.get(Enums.AllianceColor.RED, Pose.class);
```

## Reading and writing

| Method | Behavior |
| --- | --- |
| `set(key, value)` | Stores the value (key and value must be non-null) and fires every callback registered for that key. Callbacks run against a snapshot of the list, so a callback may register, deregister, or set the same key without corrupting the iteration. Every callback is invoked even if one throws; the first failure is then rethrown, so a failing callback is not silently swallowed. |
| `get(key, type)` | Returns the value cast to `type`, or `null` if absent. Throws `ClassCastException` if the stored value is not of the requested type. |
| `getOrDefault(key, type, defaultValue)` | Returns the stored value if present and of the right type. Otherwise it **stores the default and returns it** — a write, not just a read. A `null` default is returned without storing anything. |
| `getIfPresent(key, type)` | Pure read: like `get()`, but returns `null` instead of throwing when the stored value is not of the requested type, and — unlike `getOrDefault()` — never writes anything into the board. Use it for conditions that poll optional state without mutating it. |
| `putIfAbsent(key, type, value)` | Stores the value only if the key is not already present, and returns the value now stored (the existing one, or the new one). The check and the write happen together, and callbacks fire only when a value is actually stored. Throws `ClassCastException` if the key already holds a value of a different type. |
| `has(key)` | True when the key exists. Useful for condition nodes. |

**Pitfall: `getOrDefault` writes.** If the key is absent — or holds a value of the wrong type — `getOrDefault` stores the default (and fires callbacks). If you only want to read, use `getIfPresent`.

## Callbacks

```java
board.registerCallback("ready", (key, value) -> telemetry.addData("Ready", value));
```

`BlackboardCallback<T>` is a functional interface with one method: `onChange(String key, T value)`. The callback receives the stored value cast to `T` — the cast is unchecked, so keep one value type per key or the callback will fail with a `ClassCastException` at runtime.

| Method | Behavior |
| --- | --- |
| `registerCallback(key, callback)` | Adds a callback for the key. |
| `deregisterCallback(key, callback)` | Removes that callback; a `null` callback is ignored, and the key's entry is removed when its last callback goes. |
| `getCallbacks(key)` | A copy of the registered callbacks — callers cannot mutate the board's internal list. |

Deregister callbacks when the component that owns them is discarded. `remove(key)` clears both the value and its callbacks; use `removeValue(key)` rather than `remove(key)` if you need to clear a value without removing its callbacks (for example, resetting state between runs without losing an emergency-stop callback), and `removeCallbacks(key)` to drop only the callbacks while keeping the value. `clearAll()` removes every value and every callback.

`Blackboard` is the generic equivalent of BehaviorArchitectures' `util` Blackboard, kept API-compatible so that library can swap its `util` module for this one later. Both are API-compatible with the same pattern — but they are different classes in different packages, so do not mix them in one board.
