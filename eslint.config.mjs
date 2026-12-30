import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // DialKit is a development-only tuning tool. Keep it out of production
  // bundles: only dial-panel.tsx may import it, and only dev-tuning.tsx loads that.
  // next.config.ts adds its save helper, which only runs with `next dev`.
  // Typefaces load only in src/styles/fonts.ts so a font swap is one file.
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["dialkit", "dialkit/*"],
              message:
                "DialKit is development-only. Add dials to src/components/site/dial-panel.tsx, which production never loads.",
            },
            {
              group: ["next/font", "next/font/*"],
              message:
                "Load typefaces only in src/styles/fonts.ts. Components use type roles (text-body, text-title …), never a font directly.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["next.config.ts", "src/components/site/dial-panel.tsx", "src/styles/fonts.ts"],
    rules: { "no-restricted-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
