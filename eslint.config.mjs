import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import solid from "eslint-plugin-solid/configs/v2-strict";

// Strict lint setup for learning SolidJS 2 best practices.
// - typescript-eslint strict + type-checked rules (type info via projectService)
// - eslint-plugin-solid v2-strict (Solid 2.0 semantics + strongest opinions)
// - ESLint's recommended baseline + extra strictness at the bottom
//
// Note on TypeScript versions: `typescript` resolves to the @typescript/typescript6
// compatibility package — the official TypeScript 7 "side-by-side" setup, because
// typescript-eslint needs the TS6 API until it supports TS 7 (upstream #10940).
// TypeScript 7.1 itself is installed as @typescript/native and provides `tsc`.
// Bun's `bun lint` reads this same config; Bun's type-aware rules get their
// types from `bun check`.
export default tseslint.config(
  // Never lint these
  { ignores: ["dist/**", "**/*.gen.ts", "eslint.config.mjs"] },

  // Baseline: ESLint recommended
  js.configs.recommended,

  // Strict, type-checked TypeScript rules
  ...tseslint.configs.strictTypeChecked,

  // Solid 2.0 strict rules (reactivity, removed 1.x APIs, store mutations, ...)
  {
    ...solid,
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ...(solid.languageOptions ?? {}),
      parser: tseslint.parser,
      parserOptions: { ...(solid.languageOptions?.parserOptions ?? {}) },
    },
  },

  // Browser + ES globals (document, window, ...) and type information
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.es2021 },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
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
);
