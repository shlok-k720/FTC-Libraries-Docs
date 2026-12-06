---
layout: page
library: ftcutils
topic: storage
permalink: /docs/ftcutils/storage/
title: Persistent storage
description: Save settings between runs with typed defaults.
---

`Storage` (`com.rmsftc.utils.ftc.utils.Storage`) is persistent key-value storage backed by Android `SharedPreferences`. **All values are stored as strings**; typed access goes through `Value<T>` (built-ins for the common types, custom implementations for anything else). Keep stable keys and pass a default when a value has never been written.

```java
import com.rmsftc.utils.ftc.utils.Storage;

// Inside an OpMode with hardwareMap available:
Storage storage = new Storage(hardwareMap);
boolean practiceMode = storage.getBoolean("practice_mode", false);
```

## Constructing a `Storage`

| Constructor | Behavior |
| --- | --- |
| `new Storage()` | Uses the application context via `AppUtil`. |
| `new Storage(Context appContext)` | Uses the given context. Preferences file: `"comRmsFtcFTCUtilsStorageManager"`, `MODE_PRIVATE`. |
| `new Storage(HardwareMap hardwareMap)` | Uses `hardwareMap.appContext`. |

There is also a shared instance: `Storage.instance`, created by `Hooks` when the event loop is created (see below) and cleared on destroy; `Storage.c()` is a factory that returns `new Storage()`. Prefer constructing your own `Storage` with an explicit context unless you know `Hooks` has run.

## Typed access

| Method | Behavior |
| --- | --- |
| `getString(key, defaultValue)` / `getInt` / `getLong` / `getDouble` / `getFloat` / `getBoolean` | Reads `key`, parsed by the matching built-in `Value`, or returns `defaultValue` when the key is absent **or** its stored string fails to parse. |
| `set(key, Value<T> type, T value)` | Stores `value` under `key`, formatted by `type` (`type.format(value)`). |
| `get(key, Value<T> type, T defaultValue)` | Reads `key` parsed by `type`, or `defaultValue` on absence or parse failure. |
| `has(key)` | True when the key exists. |
| `remove(key)` | Deletes the key. |

All writes use `SharedPreferences.edit()...apply()` — asynchronous, so a value written just before the app is killed may not have landed yet; do not treat a write followed immediately by process death as durable.

## `Value<T>` — how a value becomes a string

`Value<T>` (`com.rmsftc.utils.ftc.utils.Value`) is the format/parse interface: `format(T value)` turns a value into the stored string, `parse(String stored)` reads it back. Built-ins cover the common types — `Value.STRING`, `INT`, `LONG`, `DOUBLE`, `FLOAT`, `BOOLEAN` — each formatting with the matching `toString` and parsing with the matching `parseX`. Implement the interface for custom types (poses, enums, and so on), and make sure `parse(format(v))` returns `v` for every value you store.

## `setPref` — now documented from source

`setPref(String key, Object value)` stores `value.toString()` as the string for `key`. That is the whole serialization: there is no type tag and no formatter. A value written with `setPref` can only be read back reliably with `getString` — or with a `get(key, type, default)` whose `parse` understands that `toString()` output. **Prefer the typed `set(key, Value<T>, value)` / `get` methods for anything you need to read back reliably**, especially for numbers and booleans: `setPref("speed", 0.8)` followed by `getDouble("speed", 0.0)` happens to work because `Double.toString(0.8)` parses back, but `setPref` on an object whose `toString()` is not a parseable representation (the default `ClassName@hash` form, for example) stores a string that no typed getter can read.

## `Hooks` — lifecycle wiring

`Hooks` (`com.rmsftc.utils.ftc.utils.Hooks`) wires event-loop lifecycle for the OpMode manager and storage: on event-loop creation it captures the `OpModeManagerImpl` and creates `Storage.instance`; on destroy it clears both. `Hooks.getOpModeManager()` returns the captured manager (or `null` before creation), and `injectCustomTelemetry(Telemetry)` replaces the active OpMode's telemetry — used to inject dashboard telemetry, for example. The server / WebSocket parts of `Hooks` are commented out in `v0.1.3` and do nothing.

Test first-run defaults and retained values separately. Do not store transient match state that should reset on every initialization — `Storage` persists across OpMode runs and app restarts, so a stale flag from a previous match will still be there.
