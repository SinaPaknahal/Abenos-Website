// Builds dist-preview/abnoos.html: one self-contained file (JS + CSS inlined)
// for sharing the design as a static preview.
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const result = await build({
  entryPoints: [path.join(root, "preview/main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  write: false,
  outdir: "out",
  alias: { "@": path.join(root, "src") },
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "css", ".webp": "dataurl" },
  logLevel: "warning",
  logOverride: { "unsupported-css-nesting": "silent" },
});

const js = result.outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = result.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "";
const safeJs = js.replace(/<\/script/gi, "<\\/script");

const html = `<meta charset="utf-8">
<title>آبنوس — پیش‌نمایش طراحی</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@200..900&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>${css}</style>
<div id="root"></div>
<script>${safeJs}</script>
`;
mkdirSync(path.join(root, "dist-preview"), { recursive: true });
writeFileSync(path.join(root, "dist-preview/abnoos.html"), html);
console.log(`dist-preview/abnoos.html  ${(html.length / 1024).toFixed(0)} KB`);
