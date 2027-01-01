# portal.klonow.ski

The front page of the suite at [klonow.ski](https://klonow.ski): one card per app on
`*.klonow.ski`, live or planned. A Nuxt app on Cloudflare Workers, built on the suite's shared
layer, [`@klonowski/base`](https://github.com/jimklonowski/base.klonow.ski).

## Requirements

- Node 24 (`.nvmrc`; 22.22+ also works)
- pnpm through corepack: `corepack enable`, and the version in `package.json` is used automatically

## Commands

| Command | Does |
| --- | --- |
| `pnpm install` | Installs dependencies, the base layer included, then runs `nuxt prepare` |
| `pnpm dev` | Dev server on http://localhost:3000 |
| `pnpm check` | Lint, typecheck and tests |
| `pnpm og` | Redraws the link-preview picture, `public/og/home.png` |
| `pnpm build` | Builds for Cloudflare Workers |
| `pnpm preview` | Builds, then runs the Worker locally with wrangler |
| `pnpm deploy` | Checks, builds and deploys |

## Adding an app to the page

1. Add an entry to `shared/utils/suiteApps.ts`.
2. For a live app, add its logo as `public/logos/<id>.svg`.
3. `pnpm og`: the link-preview picture has a key per app.
4. `pnpm check` (a test fails on a live app without a logo), then deploy.

A card wears its app's accent color. A new accent is the one thing that needs a release of the
base layer first.

## Link preview

A link to the site shows a card: the title, a line of description and a 1200 by 630 picture.
`app/app.vue` sets the tags with the layer's `useSuiteCard()`; `scripts/make-og.mjs` draws the
picture with `@klonowski/base/card` (the suite's frame, the words, and the page's card file with
a tab and a key per app) and writes `public/og/home.png`, which is committed. Run `pnpm og` after
changing the script, the words or the app list, and after a release of the base layer that
changes an accent: the picture is a file and does not follow the theme by itself. `fontkit` and
`sharp` are dev dependencies for this script only.

## The base layer

The theme, fonts, Nuxt UI setup, Workers preset, lint rules and the shared components
(`SuiteApp`, `SuiteModeToggle`, `TuiHeader`) come from `@klonowski/base`, installed from GitHub
at the tag in `package.json`. Its README describes what it provides.

To take a new release of it, change the tag in `package.json` and run `pnpm install`.

To work on the layer and see it here, clone it beside this folder and link it:

```sh
pnpm link ../base.klonow.ski
pnpm dev
```

The link is one `overrides` line that pnpm adds to `pnpm-workspace.yaml`. Do not commit it:
delete the line and run `pnpm install` to go back to the released package.

## Deploying

```sh
pnpm deploy
```

The Worker is `klonow-ski` (`wrangler.jsonc`), with the custom domain `klonow.ski` attached in
the Cloudflare dashboard. It has no bindings: no database, bucket or key-value store.
`compatibilityDate` in `nuxt.config.ts` and `compatibility_date` in `wrangler.jsonc` must be equal.

## Branches

Git flow. Features branch from `develop` (`git flow feature start <name>`) and merge back; a
release (`git flow release start <yyyy.mm.dd>`) merges into `master` and `develop`, is tagged,
and is what gets deployed.
