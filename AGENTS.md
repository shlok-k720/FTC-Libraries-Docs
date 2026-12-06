# Maintaining FTC Libraries Docs

## Structure and content

- Keep documentation in `docs/`, presentation in `_layouts/`, `_includes/`, and `assets/`, and navigation metadata in `_data/navigation.yml`.
- This is a GitHub Pages project site. Use `relative_url` for internal links and assets so the `/FTC-Libraries-Docs` base path works. Keep permalinks stable.
- GitHub Actions deploys pushes to `main` through `.github/workflows/pages.yml`; Pages must be configured to use GitHub Actions. Branch-based Pages builds are also supported.
- Documentation pages use the `page` layout and a front-matter `toc` list. Keep its anchors aligned with Markdown headings. Library landing pages also appear in `_data/navigation.yml`; preserve stable page URLs and update the sidebar and home cards there when adding or moving a library.
- Treat library repositories, tags, build files, and release notes as the source of truth. Verify coordinates, versions, APIs, and compatibility before publishing instructions. Clearly label incomplete content and placeholders; link upstream rather than inventing details.
- When adding a library, add its page and navigation entry together. Keep the overview, modules, installation, quick start, features, and version/changelog information useful and accurate for that library.

## Authoring

- Prefer Markdown headings and fenced code blocks. Use Rouge language identifiers `java`, `kotlin`, `groovy`, `toml`, and `properties`; Kotlin Gradle uses `kotlin` and Groovy Gradle uses `groovy`.
- For labeled examples, capture the code and pass it to `{% include code.html title="File.java" language="java" code=example %}`. For reusable sections, capture Markdown and pass it to `section.html` with a unique, stable `id`; pass `level=3` for subsections. See `docs/authoring.md`.
- Escape HTML when adding Liquid output, preserve keyboard accessibility and mobile navigation, and do not add client-side dependencies just for syntax highlighting.

## Validation

- Use Ruby 3.x, not Ruby 4: GitHub Pages' CommonMarker dependency requires Ruby below 4. Keep `.ruby-version`, the workflow Ruby version, and local setup instructions consistent when changing runtimes. Keep the Pages dependency pinned to prevent resolution to obsolete Jekyll versions.
- Run `bundle install` after dependency changes, then `bundle exec jekyll build` (or `bundle exec jekyll serve` for local inspection).
- Check changed links, navigation, anchors, and generated code highlighting under the configured base path. GitHub Pages supports only its bundled plugins; avoid custom plugins and dependencies requiring a separate build pipeline.
