# catenahq/website -- catena.run

Astro static marketing site. EN at `/en/`, FR at `/fr/`; `/` sends the
visitor to one of them by `lang` cookie, then browser language.
Self-contained. Brand tokens come from `@catenahq/contracts/brand`.

The docs site (docs.catena.run) lives in its own repo at
github.com/catenahq/docs.

## Develop

```bash
npm install
npm run dev
# -> http://localhost:4321
```

## Build

```bash
npm run build
# astro build -> dist/
```

The edition prices come from the Polar products at build time
(`src/lib/polar-prices.ts`). Each paid edition is one monthly Polar
product with the metadata `catena_edition` set to `pro` or `business`
and a fixed CAD and USD price. The build reads them with
`POLAR_PRODUCTS_TOKEN`, an organization access token with the
`products:read` scope (a repository secret in CI); `POLAR_API_BASE`
points it at the sandbox (`https://sandbox-api.polar.sh`) for a test.
Without the token a local build shows no amounts, and a build with `CI` set
fails; the `site` check builds with `CI=false`.

The home page's apps section reads the app catalog at build time with
`readCatalog()` from `@catenahq/contracts/catalog/read.mjs`, which runs the
catalog document of the sibling `../catena-templates` checkout with uv. It
shows the number of ready apps and a carousel of their logos
(`src/components/AppCarousel.astro`), each linking to the app project's own
website; the logos are served under
`/catalog-logos/` (`src/pages/catalog-logos/[file].ts`). A build that cannot
read the catalog prints one warning and shows the catalog link with no number
and no carousel.

The home page shows panel screenshots from the contracts `screenshots/`
folder (`src/components/Screenshot.astro`), in the page's language and the
current theme. A build that names an image the folder lacks fails.

The header's selector pairs a language with a currency (FR - CA$,
EN - CA$, EN - US$) and remembers the currency; a browser set to en-US
starts on US$.

## Test (i18n key parity)

```bash
npm run test:i18n
```

## Deploy

GitHub Pages via `.github/workflows/deploy-pages.yml`: every push to
`release` publishes the site that the `ci.yml` push run of the same tree built
(`npm run build` -> `dist/`; the deploy builds only when there is none, and
does not publish a tree whose CI failed), and a daily run on `release` always
builds, to pick up price changes made in Polar. The custom
domain catena.run is set via `public/CNAME`. `main` is the active-edit
branch and does not deploy.

## CI

`.github/workflows/ci.yml` calls the shared PR workflow of catenahq/contracts,
which reads `.github/checks.yml`. `ci/run <name>` runs one check, the same in CI
and on a workstation.

- the `gates` of the shared workflow: unicode hygiene, repo rules, comment
  prose and duplication (`.jscpd.json`)
- `site` (`bash ci/run site`): `npm ci`, i18n key parity, Astro typecheck and
  the build, with no Polar token, so the build renders no amounts; it runs with
  uv and the contracts and catena-templates siblings checked out
- `scan`: the scanctl security scan, with the baseline in `.scanctl/`

## Add a page

Add one file, `src/pages/[locale]/<slug>.astro`. Its `getStaticPaths`
returns every entry of `locales` from `@catena/i18n`, so it renders at
`/en/<slug>` and `/fr/<slug>` (see `src/pages/[locale]/contact.astro`).
Use the `Base.astro` layout with the page's `locale`. Page strings live
in `src/i18n/<lang>/`, with the same keys in every locale.

## Styling

Tailwind CSS. `src/styles/global.css` loads the brand theme from
`@catenahq/contracts/brand/theme.css` and adds `shadow-card`. Colours come
only from the theme's utilities: the page sits on the tint `bg-page`, cards
on `bg-surface` with `border-line` and `shadow-card`, bands inside a card on
`bg-subtle`, a muted section on `bg-page-muted`; text is `text-heading`,
`text-default`, `text-muted` and `text-link`; a form control's edge is
`border-control` and keyboard focus `ring-focus`; a badge or icon chip is
`bg-accent-soft` with `text-accent-ink`; a status is `text-<status>` on
`bg-<status>-soft` (info, success, warning, danger); buttons are the
`btn-primary` / `btn-secondary` / `btn-tertiary` pills the docs site shares.

The components adapted from AstroWind (MIT, notice in
`src/components/LICENSE.md`) sit in AstroWind's folders:

- `src/components/widgets/`: the home page sections, `Hero`, `Features2`,
  `Steps`, `FAQs`, `Content` and `CallToAction`;
- `src/components/common/`: `Header`, `Footer`, `ToggleTheme`, `ToggleMenu`,
  `ApplyColorMode`, `Intersect` (the reveal on scroll), and `WidgetWrapper`
  with a `Headline`, which every section uses;
- `src/components/ui/`: `Button` and the shared `types.ts`.

The site's own components sit beside them in `src/components/`. Header and
footer content per locale comes from `src/navigation.ts`. Icons are Tabler
icons through astro-icon; a new icon name is added to the `include` list in
`astro.config.mjs`.

Every navigation is a full page load: the inline scripts in `<head>` set the
theme and the currency before first paint, and the other scripts run once on
load.

The theme toggle stores the visitor's choice and sets `dark` or `light`
on `<html>`; the brand tokens and Tailwind's `dark:` variant both read
it, and the OS preference applies when nothing is stored.

## Add a language

1. Add it to `astro.config.mjs::i18n.locales`.
2. Add it to `src/i18n/<lang>/` (one JSON file per namespace,
   mirroring the EN shape).
3. Add it to `LOCALES` in `scripts/i18n-parity.mjs`.
4. Add it to `locales` + the `bundles` map in `src/i18n/index.js`;
   every page under `src/pages/[locale]/` then renders it.
5. Run `npm run test:i18n` -- it will tell you which keys still need
   translation.
