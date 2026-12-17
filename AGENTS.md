# catenahq/website -- catena marketing site

Astro marketing site. Builds standalone (`npm run build` ->
`astro build` -> `dist/`). The docs site lives in its own repo at
github.com/catenahq/docs and ships as its own deployment.

## Build flow

- `npm run dev` -- Astro dev server.
- `npm run build` -- marketing-only Astro build into `dist/`.
- `npm run check` -- typecheck (Astro check).
- `npm run test:i18n` -- bilingual parity gate (EN + FR key parity).

## Brand + legal contracts (sibling read)

`@catenahq/contracts` is consumed via sibling-directory read.
`package.json` declares it as
`"@catenahq/contracts": "file:../contracts"`, so npm symlinks
`node_modules/@catenahq/contracts` to the sibling `catena/contracts/`
checkout. Edits in `contracts/` are visible immediately on the next
`npm run dev` / `npm run build`.

Local dev assumes the standard `catena/website/` + `catena/contracts/`
sibling layout (the workspace layout). CI mirrors this: the `site`
check runs with website in `ws/website` and catenahq/contracts in
`ws/contracts`, and the deploy checks out website into `website/` and
catenahq/contracts into `contracts/` under `$GITHUB_WORKSPACE`.

catenahq/contracts is public, so the sibling-checkout steps need no
token.

The build also reads the app catalog from the sibling
`catena-templates/` checkout, through `readCatalog()` of the contracts
package, which needs uv (README.md, "Build"). Without it the build
warns once and the home page shows no app count and no carousel.

To roll out a contracts change: edit `contracts/`, push contracts,
push website (or whichever consumer needs the new value). CI clones
contracts fresh on every run.

## Content rules

- Never write "playbook" in client-facing copy. Use "automation
  flow" or "managed operation" instead.
- Bilingual parity is enforced by `npm run test:i18n` (CI gate). Any
  new key lands in EN and FR in the same commit.
- Canadian English + Quebec French (not American English / France
  French).
- Cross-page references must be real hyperlinks; verify the target
  exists before linking. No naked prose pointers.
- No emojis or em-dashes in copy or code. Plain hyphens + straight
  quotes only.
- No AI-slop fragments: no participle in place of a verb, no participle tails after commas, no colon standing in
  for a verb, no comma list of noun phrases posing as a sentence. Normal short forms stay (FAQ "No.", "14-day trial.",
  error messages, labels, meta descriptions, reference lists).
- Never mention the operator infrastructure, automation, or any
  filesystem path that lives outside this repo.
- Never use `ClientRouter` or view transitions: the theme and currency
  scripts assume full page loads.

## Working on Astro

Use the Astro MCP (`mcp__Astro_docs__search_astro_docs`) for any
Astro / Starlight feature question rather than guessing from memory.

## Security invariants (machine-enforced -- do not weaken silently)

- Edition prices render from the Polar products at build time
  (src/lib/polar-prices.ts); never reintroduce hand-synced price strings.
  The Polar token is read-only (products:read) and stays a CI secret.
- Legal pages render verbatim from the contracts package; msa.json
  pins the accepted revision -- never inline legal text here.
- No secrets in tree or history (gitleaks). Never push the local
  backup-pre-reroot-* branches: they hold history that predates the
  published one.
