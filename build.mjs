import { context } from "esbuild";
import {
  rmSync,
  mkdirSync,
  readdirSync,
  copyFileSync
} from "node:fs";
import { join } from "node:path";

const watch = process.argv.includes("--watch");

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });

  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const source = join(src, entry.name);
    const destination = join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(source, destination);
    } else {
      copyFileSync(source, destination);
    }
  }
}

rmSync("dist", { recursive: true, force: true });
copyDir("public", "dist");

const ctx = await context({
  entryPoints: {
    "scripts/content": "src/scripts/content.ts",
    "scripts/background": "src/scripts/background.ts",
    "popup/popup": "src/popup/popup.ts"
  },
  outdir: "dist",
  bundle: true,
  platform: "browser",
  format: "iife",
  target: "chrome120",
  charset: "utf8",
  minify: !watch,
  sourcemap: watch,
  treeShaking: true,
  legalComments: "eof",
  logLevel: "info"
});

try {
  if (watch) {
    await ctx.watch();
    console.log("Surveillance active");
  } else {
    await ctx.rebuild();
    await ctx.dispose();
    console.log("Compilation terminee !");
  }
} catch (error) {
  console.error(error);
  await ctx.dispose();
  process.exit(1);
}
