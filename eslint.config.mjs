import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // DialKit is a development-only tuning tool. Keep it out of production
  // bundles: only dial-panel.tsx may import it, and only dev-tuning.tsx loads that.
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["dialkit", "dialkit/*"],
              message:
                "DialKit is development-only. Tune with useDialKit locally, save the values into code, and remove the import before committing.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/site/dial-panel.tsx"],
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
