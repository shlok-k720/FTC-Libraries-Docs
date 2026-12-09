---
layout: page
library: ftcutils
topic: installation
permalink: /docs/ftcutils/installation/
title: Installation
description: Add FTCUtils to your FTC project.
---

There are two steps: tell Android Studio where to download the library from, then add the library to your project.

## Step 1: Add the download locations

Open `build.dependencies.gradle` and add these two lines inside the `repositories { }` block. Keep the lines that are already there.

```groovy
maven { url 'https://jitpack.io' }
maven { url 'https://repo.dairy.foundation/releases' }
```

The second line is needed because one part of FTCUtils is downloaded from there. If you leave it out, the sync will fail.

## Step 2: Add the library

Open `TeamCode/build.gradle` and add this line inside the `dependencies { }` block:

```groovy
implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.1.3'
```

This one line brings in everything: the math and control helpers, the menus and logging, and the motor helpers. You do not need to add anything else.

If your project uses `build.gradle.kts` instead, the same line looks like this:

```kotlin
implementation("com.github.shlok-k720.FTCUtils:ftc:v0.1.3")
```

## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. You have now installed FTCUtils. If the sync ends with no red errors, it worked.

Next, [run the quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}) to check the library works in your code.

## If you only want part of it

Most teams should use the line above. It is the simplest choice.

If you are writing code that runs without the robot, like a test on your computer, you can add only the math and control helpers instead:

```groovy
implementation 'com.github.shlok-k720.FTCUtils:core:v0.1.3'
```

Add this line as well if you also want the menus and logging helpers without the robot:

```groovy
implementation 'com.github.shlok-k720.FTCUtils:telemetry:v0.1.3'
```

Do not add these lines on top of the first one. The first line already includes them.
