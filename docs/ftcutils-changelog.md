---
layout: page
library: ftcutils
topic: changelog
permalink: /docs/ftcutils/changelog/
title: Changelog
description: What changed in each version of FTCUtils.
---

This page lists what changed in each version. The current version is `v0.1.4`. Full notes for every version are on the [releases page](https://github.com/shlok-k720/FTCUtils/releases).

## v0.1.4 — 2026-12-12 (current)

- The logger gained levels (DEBUG, INFO, WARN, ERROR) with a minimum-level filter, lazy messages that are only built when someone is listening, and a sink adapter for other libraries. One broken log sink no longer breaks the others. See [Logging]({{ '/docs/ftcutils/logging/' | relative_url }}).

## v0.1.3 — 2026-11-24

- Fixed field-centric driving going the wrong way. It now turns the correct direction.
- Fixed PID controllers. They now work out the difference between the target and the measurement themselves, as documented. Before, parts of the controller used the wrong number.
- Fixed the clock drifting by a tiny amount (about a billionth of a second).
- Wrote down that daemons run in no particular order. If order matters, sort them by name yourself.

If you upgrade to this version, remove any workaround you added for the old behavior — for example a negated heading, or passing a precomputed difference to a controller. Leaving a workaround in will now break things in the opposite direction.

## v0.1.2 — 2026-11-23

- Fixed daemon methods written in Java not registering. If a plain `public static void` daemon method was silently not running, this version fixes it.
- Moved version numbers into one file, and added the download location the library needs.

## v0.1.1 — 2026-11-22

- Moved `Clock` so code that runs without the robot can use it too. If you upgrade from `v0.1.0`, update your import to `com.rmsftc.utils.Clock`.

## v0.1.0 — 2026-11-22

- First release. Math helpers, filters, controllers, shared values, tunable values, menus, logging, storage, motors and mecanum drive, and daemons.

Next, go back to [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}) to add the current version to your project.
