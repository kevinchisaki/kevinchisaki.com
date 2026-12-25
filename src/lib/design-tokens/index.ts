import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { colorTokens, parseThemeDeclarations, typeTokens } from "./parse";

export { contrastRatio } from "./parse";
export type { ColorToken, TypeToken } from "./parse";

/**
 * The tokens the site ships, read from src/styles/tokens.css at build time.
 * Tokens only change on deploy, so this is cached for the life of the build.
 */
export async function getDesignTokens() {
  "use cache";
  cacheLife("max");

  const css = await readFile(
    path.join(process.cwd(), "src/styles/tokens.css"),
    "utf8",
  );
  const declarations = parseThemeDeclarations(css);
  const colors = colorTokens(declarations);

  return {
    palette: colors.filter((token) => token.name.startsWith("--color-zinc-")),
    roles: colors.filter(
      (token) => !token.name.startsWith("--color-zinc-") && token.hex,
    ),
    type: typeTokens(declarations),
  };
}
