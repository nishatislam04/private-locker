/*
 * Type-check app code only.
 *
 * `src/components/ui` is vendored AshlarUI registry code. App files still receive full types from
 * it, but errors inside it are not reported (matching the fmt and lint ignores). Every matching file
 * is named explicitly and `--no-follow-imports` keeps errors from excluded imports out of the report.
 *
 * Don't exclude the UI folder in tsconfig.json: Vite's `resolve.tsconfigPaths` stops applying the
 * `@/` alias to files outside tsconfig, which breaks the build.
 */
const UI_DIR = "src/components/ui/";

const files = [
  ...new Bun.Glob("src/**/*.{ts,tsx}").scanSync(),
  ...new Bun.Glob("scripts/**/*.{ts,tsx}").scanSync(),
]
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => !file.startsWith(UI_DIR))
  .concat("vite.config.ts")
  .sort();

const result = Bun.spawnSync(
  [process.execPath, "check", "--no-script", "--no-follow-imports", ...files],
  { stdout: "inherit", stderr: "inherit" },
);

process.exit(result.exitCode);
