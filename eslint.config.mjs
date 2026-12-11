import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import commentLength from "eslint-plugin-comment-length";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Wraps comments at the Prettier print width; Prettier itself never reflows comments.
  commentLength.configs["flat/recommended"],
  {
    rules: {
      "comment-length/limit-single-line-comments": ["warn", { maxLength: 112 }],
      "comment-length/limit-multi-line-comments": ["warn", { maxLength: 112 }],
    },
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
