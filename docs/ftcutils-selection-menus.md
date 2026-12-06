---
layout: page
library: ftcutils
topic: selection-menus
permalink: /docs/ftcutils/selection-menus/
title: Selection menus
description: Collect driver choices before autonomous begins.
---

Build questions and choices in the `telemetry` module, then give the questions to a `Prompter`. Highlighting an answer is not the same as confirming it. Read the collected answers after confirmation and define a default if the driver starts without completing the menu.

`GamepadMenu` integrates the prompter with the FTC gamepad. Test navigation and confirmation in initialization without running any mechanism.
