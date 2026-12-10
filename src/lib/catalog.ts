import { extname } from "node:path";
import { readCatalog } from "@catenahq/contracts/catalog/read.mjs";

// An app as readCatalog() of @catenahq/contracts/catalog/read.mjs returns it.
export interface CatalogApp {
  id: string;
  categories: string[];
  en: { display_name: string; summary: string };
  fr: { display_name: string; summary: string };
  logo: { file: string; notice: string | null } | null;
}

// The ready apps of the sibling catena-templates checkout, or null after one
// warning when they cannot be read. One run per build.
export const catalogApps = (): Promise<CatalogApp[] | null> => readCatalog();

// The file name an app's logo is served under, in /catalog-logos/.
export const logoName = (app: CatalogApp) => `${app.id}${extname(app.logo!.file)}`;
