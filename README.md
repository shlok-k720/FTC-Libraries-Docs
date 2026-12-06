# FTC Libraries Docs

A dark-mode documentation site for FTC libraries, built with Jekyll and GitHub Pages.

## Run locally

Use Ruby 3.x (3.3.14 is pinned in `.ruby-version` and used by CI). Ruby 4 is not supported by the GitHub Pages dependency stack. On macOS with Homebrew:

```sh
brew install ruby@3.3
export PATH="$(brew --prefix ruby@3.3)/bin:$PATH"
ruby --version
gem install bundler -v 2.3.27
```

Keep the versioned Ruby path ahead of Homebrew's default Ruby in your shell configuration if you want it to persist. With the supported Ruby active, run:

```sh
bundle install
bundle exec jekyll serve
```

If Bundler tries to install `posix-spawn` through GitHub Pages 8 / Jekyll 1.2, it has fallen back to an obsolete stack. Switch away from Ruby 4 and use this repository's pinned Gemfile and lockfile; do not install those old dependencies.

Open the address printed by Jekyll, including the `/FTC-Libraries-Docs/` base path (normally `http://127.0.0.1:4000/FTC-Libraries-Docs/`). Edits are rebuilt while the server runs; restart it after changing `_config.yml`. To build without serving, run `bundle exec jekyll build`; the static output is in `_site/`.

## Deploy to GitHub Pages

In the repository's **Settings → Pages**, choose **GitHub Actions** as the source. `.github/workflows/pages.yml` builds and deploys pushes to `main`; it can also be run manually from the Actions tab. The resulting project site is `https://shlok-k720.github.io/FTC-Libraries-Docs/`.

Alternatively, choose **Deploy from a branch**, select the publishing branch and `/ (root)`, and GitHub Pages will build the Jekyll site itself. Choose one deployment source, not both. The site uses GitHub Pages-supported Jekyll features. If the deployment URL changes, update `url` and `baseurl` in `_config.yml`.

## Repository map

- `docs/` contains flat `<library>-<topic>.md` files and the site guides. Front matter preserves the public page URLs independently of file placement.
- `_data/navigation.yml` controls the documentation selector, each library's chapter order, and home-page cards.
- `search.json` builds the site-wide search index without an external service.
- `_layouts/`, `_includes/`, and `assets/` contain the site presentation.
- `_config.yml` and `Gemfile` configure the Jekyll build.
- `.github/workflows/pages.yml` builds and deploys the site with Actions.
- `AGENTS.md` describes maintenance conventions and reusable components.

Library pages are starting points, not a substitute for their upstream repositories. Check the upstream release, changelog, and build files before adding version-specific instructions.
