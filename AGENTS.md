# Maintaining FTC Libraries Docs

## Structure and content

- Keep documentation in `docs/`, presentation in `_layouts/`, `_includes/`, and `assets/`, and navigation metadata in `_data/navigation.yml`.
- This is a GitHub Pages project site. Use `relative_url` for internal links and assets so the `/FTC-Libraries-Docs` base path works. Keep permalinks stable.
- GitHub Actions deploys pushes to `main` through `.github/workflows/pages.yml`; Pages must be configured to use GitHub Actions. Branch-based Pages builds are also supported.
- Keep all documentation files directly in `docs/`. Library content is named `<library>-<topic>.md` (the site guides — `getting-started.md`, `create-a-library.md`, `authoring.md` — are the exception). For a library page, set `layout: page`, `library`, `topic`, and a stable `permalink` in front matter. Register topic IDs under the library's `chapters` in `_data/navigation.yml`; this order drives its sidebar, overview directory, and previous/next links.
- The documentation selector switches between independent library navigation trees; do not render all library chapters together in one sidebar. Search uses the Jekyll-generated `search.json` index across libraries and site guides.
- Keep installation, tutorials, examples, and troubleshooting specific to the library and version they describe. Use an optional front-matter `toc` for headings within a single long page, not for the library's chapter links. Preserve published URLs and anchors when moving content.
- Treat library repositories, tags, build files, and release notes as the source of truth. Verify coordinates, versions, APIs, and compatibility before publishing instructions. Clearly label incomplete content and placeholders; link upstream rather than inventing details.

## Authoring

- Prefer Markdown headings and fenced code blocks. Use Rouge language identifiers `java`, `kotlin`, `groovy`, `toml`, and `properties`; Kotlin Gradle uses `kotlin` and Groovy Gradle uses `groovy`.
- For labeled examples, capture the code and pass it to `{% include code.html title="File.java" language="java" code=example %}`. For reusable sections, capture Markdown and pass it to `section.html` with a unique, stable `id`; pass `level=3` for subsections. See `docs/authoring.md`.
- Escape HTML when adding Liquid output, preserve keyboard accessibility and mobile navigation, and do not add client-side dependencies just for syntax highlighting.

## Validation

- Use Ruby 3.x, not Ruby 4: GitHub Pages' CommonMarker dependency requires Ruby below 4. Keep `.ruby-version`, the workflow Ruby version, and local setup instructions consistent when changing runtimes. Keep the Pages dependency pinned to prevent resolution to obsolete Jekyll versions.
- Run `bundle install` after dependency changes, then `bundle exec jekyll build` (or `bundle exec jekyll serve` for local inspection).
- Check changed links, navigation, anchors, and generated code highlighting under the configured base path. GitHub Pages supports only its bundled plugins; avoid custom plugins and dependencies requiring a separate build pipeline.
