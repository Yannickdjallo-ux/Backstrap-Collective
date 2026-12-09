/**
 * Compiles every top-level src/scripts/*.ts entry to assets/<name>.js.
 * Shared code (components/, lib/) is bundled into each entry, so assets/ stays flat
 * (Shopify doesn't allow subfolders there) and no runtime chunk loading is needed.
 *
 *   node scripts/build-js.mjs           production build (minified)
 *   node scripts/build-js.mjs --watch   development watch mode
 */
import * as esbuild from "esbuild";
import { readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "src/scripts");
const watch = process.argv.includes("--watch");

const entryPoints = (await readdir(srcDir))
  .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
  .map((file) => path.join(srcDir, file));

/** @type {import("esbuild").BuildOptions} */
const options = {
  entryPoints,
  outdir: path.join(root, "assets"),
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: !watch,
  sourcemap: false,
  legalComments: "none",
  banner: { js: "/* Compiled from src/scripts by esbuild. Edit the TypeScript source, not this file. */" },
  logLevel: "info",
};

if (watch) {
  const context = await esbuild.context(options);
  await context.watch();
} else {
  await esbuild.build(options);
}
