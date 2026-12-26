/*
 * Downloads the licensed webfonts before a build or dev server starts.
 *
 * ATC Arquette may be served by this site but not published in a public
 * repo, so the files are gitignored and kept in a private Vercel Blob store.
 * Reads BLOB_READ_WRITE_TOKEN from the environment or .env.local
 * (vercel env pull .env.local). Does nothing once the files are in place.
 */
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { get } from "@vercel/blob";

const DIRECTORY = "src/assets/fonts";
/** Also listed in src/styles/fonts.ts, which loads them. */
const FILES = [
  "atc_arquette_regular_2025.woff2",
  "atc_arquette_semibold_2025.woff2",
];

const missing = FILES.filter((file) => !existsSync(`${DIRECTORY}/${file}`));

if (missing.length > 0) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.error(
      `✗ Missing ${missing.join(", ")} in ${DIRECTORY}.\n` +
        "  ATC Arquette is licensed, so it isn't in this repo. Pull BLOB_READ_WRITE_TOKEN\n" +
        "  with `vercel env pull .env.local`, or point src/styles/fonts.ts at another font.",
    );
    process.exit(1);
  }

  await mkdir(DIRECTORY, { recursive: true });
  for (const file of missing) {
    const font = await get(`fonts/${file}`, { access: "private", token });
    if (font?.statusCode !== 200) throw new Error(`${file} is not in the font store`);
    const bytes = await new Response(font.stream).arrayBuffer();
    await writeFile(`${DIRECTORY}/${file}`, new Uint8Array(bytes));
    console.log(`✓ Downloaded ${file}`);
  }
}
