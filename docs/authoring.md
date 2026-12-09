---
layout: page
title: Writing documentation
description: Add pages, sections, and readable code examples.
eyebrow: Maintainers
permalink: /docs/authoring/
toc:
  - title: Pages and navigation
    anchor: pages-and-navigation
  - title: Code blocks
    anchor: code-blocks
  - title: Highlighting examples
    anchor: highlighting-examples
previous:
  title: Create an FTC library
  url: /docs/create-a-library/
---

## Pages and navigation

Keep all pages directly in `docs/`, named `<library>-<topic>.md` for library content. Set `layout: page`, `library`, `topic`, `title`, `description`, and `permalink` in front matter. Use `topic: index` for a library's overview. Register its topic IDs under the appropriate `chapters` entry in `_data/navigation.yml`; that order sets the selected library's sidebar, topic directory, and previous/next links.

The documentation dropdown switches between library overviews; only that library's chapters appear in the sidebar. File placement does not determine public URLs. The search bar indexes all documentation pages from `search.json`.

Write installation and examples for the specific library and version, not as reusable generic guides. Link to other libraries only when a dependency or API relationship calls for it.

Use ordinary Markdown `##` and `###` headings within a page. For longer pages, add a `toc` list with `title` and `anchor` entries matching the generated heading IDs. For custom sections, capture Markdown content and include it:

{% raw %}
```liquid
{% capture section_content %}
Markdown **works** inside this section.
{% endcapture %}
{% include section.html title="Getting started" id="getting-started" content=section_content %}
{% include section.html title="Details" id="details" level=3 content=section_content %}
```
{% endraw %}

IDs must be unique on a page. Supply `id` explicitly for stable links; `level=3` creates a subsection, otherwise the component creates a level-two section.

## Code blocks

Every Java or Kotlin example goes in a synced tab box with both versions, so readers see the language they use. Switching one tab box switches every tab box on the page, and the choice is remembered. Capture the two versions and pass them to the `code-tabs.html` include:

{% raw %}
```liquid
{% capture java_code %}
System.out.println("Ready");
{% endcapture %}
{% capture kotlin_code %}
println("Ready")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}
```
{% endraw %}

For Gradle snippets, the Java tab shows Groovy and the Kotlin tab shows Kotlin DSL:

{% raw %}
```liquid
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}
```
{% endraw %}

Both versions must do exactly the same thing. In Java, the scheduler is `IScheduler.getInstance()`; in Kotlin it is `IScheduler.instance`.

Use plain fenced Markdown only for output and other non-code text. Jekyll's Rouge highlighter renders code at build time, without a third-party CDN. Use `toml` for `libs.versions.toml` and `properties` for `gradle.properties`.

To add a filename or label, use the reusable code component:

{% raw %}
```liquid
{% capture example %}
public class Robot {
    public void start() {
        System.out.println("Ready");
    }
}
{% endcapture %}
{% include code.html title="Robot.java" language="java" code=example %}
```
{% endraw %}

The component accepts the same language names as fenced blocks. Keep examples short, runnable where practical, and specific about placeholders and the version they target.

On rendered pages, code blocks show a **Copy** button. Keep code in standard fenced Markdown or the `code.html` include so it receives syntax highlighting and copy support.

### Highlighting examples

These are illustrative syntax samples, not library installation instructions.

{% capture java_example %}public class Robot {
    public void start() {
        System.out.println("Ready");
    }
}{% endcapture %}
{% include code.html title="Robot.java" language="java" code=java_example %}

{% capture kotlin_example %}class Robot {
    fun start() {
        println("Ready")
    }
}{% endcapture %}
{% include code.html title="Robot.kt" language="kotlin" code=kotlin_example %}

Groovy Gradle:

```groovy
dependencies {
    implementation 'example.group:example-artifact:1.0'
}
```

Kotlin Gradle:

```kotlin
dependencies {
    implementation("example.group:example-artifact:1.0")
}
```

`libs.versions.toml`:

```toml
[versions]
example = "1.0"
```

`gradle.properties`:

```properties
org.gradle.parallel=true
```

{% capture section_example %}Use a stable ID when linking to a section from another page.{% endcapture %}
{% include section.html title="Reusable subsection example" id="reusable-subsection-example" level=3 content=section_example %}
