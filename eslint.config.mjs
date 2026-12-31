import js from "@eslint/js";
import babelParser from "@babel/eslint-parser";
import globals from "globals";
import solid from "eslint-plugin-solid/configs/v2-strict";

// Strict lint setup for learning SolidJS 2 best practices.
// - ESLint's recommended rules as the baseline
// - eslint-plugin-solid v2-strict (Solid 2.0 semantics + strongest opinions)
// - Extra strictness at the bottom
//
// Division of labor (why this looks unusual):
// - TypeScript/TSX is parsed by @babel/eslint-parser (syntax only — it never
//   touches the `typescript` package API), because typescript-eslint does not
//   support TypeScript 7 yet (upstream typescript-eslint#10940; TS 7.0 ships
//   no JS API at all).
// - The strict TYPE-AWARE rules (@typescript-eslint/*) run through `bun lint`
//   instead — Bun implements them natively and takes type information from
//   `bun check` (see bunfig.toml: typeAware = true).
// - Zed shows this config's diagnostics inline via its built-in ESLint
//   language server; `bun lint` runs the same config plus the type-aware set.
export default [
  // The @typescript-eslint rules referenced by eslint-disable comments in the
  // source only run under `bun lint` (native), never under real ESLint — so
  // "unused directive" warnings here would be structural noise, not signal.
  { linterOptions: { reportUnusedDisableDirectives: false } },

  // Never lint these. `src/components/ui` is vendored AshlarUI registry code: treat it as
  // read-only library output and fix our own code instead of the library's style.
  {
    ignores: [
      "dist/**",
      "**/*.gen.ts",
      "eslint.config.mjs",
      "src/components/ui/**",
    ],
  },

  // Declaration-only stub: lets `eslint-disable` comments and bunfig rule
  // names referencing @typescript-eslint/* resolve without loading the real
  // plugin (which cannot run under TypeScript 7 — upstream #10940).
  // Bun implements these rules natively and runs them itself.
  { plugins: { "@typescript-eslint": { rules: { "no-explicit-any": {} } } } },

  // Baseline: ESLint recommended
  js.configs.recommended,

  // Solid 2.0 strict rules (reactivity, removed 1.x APIs, store mutations, ...)
  { ...solid, files: ["**/*.{ts,tsx}"] },

  // TypeScript/TSX parsed by Babel + browser/ES globals
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        sourceType: "module",
        babelOptions: {
          parserOpts: { plugins: [["typescript", { isTSX: true }], "jsx"] },
        },
      },
      globals: { ...globals.browser, ...globals.es2021 },
    },
    // TypeScript-aware scope analysis lives in @typescript-eslint/parser,
    // which can't run under TS 7 yet. Babel doesn't know type positions,
    // so these two core rules would flood TS files with false positives
    // (`'Omit' is not defined`, type-only imports flagged as unused).
    // `bun check` catches undefined names and unused code better anyway;
    // Bun's native TS-aware versions of these rules run via bunfig.toml.
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
    },
  },

  // Extra strictness for learning best practices
  {
    rules: {
      eqeqeq: ["error", "smart"],
      "no-console": "warn",
      "no-debugger": "error",
      "prefer-const": "error",
      "no-var": "error",
    },
  },
];
