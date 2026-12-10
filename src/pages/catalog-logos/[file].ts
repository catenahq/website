import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import { catalogApps, logoName } from "../../lib/catalog";

// Serves the logo of each catalog app that has one, for the home page's
// app carousel.
export const getStaticPaths = (async () =>
  ((await catalogApps()) ?? [])
    .filter((app) => app.logo)
    .map((app) => ({ params: { file: logoName(app) }, props: { path: app.logo!.file } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => new Response(await readFile(props.path));
