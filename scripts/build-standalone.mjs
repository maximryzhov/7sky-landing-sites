import fs from "node:fs";
import path from "node:path";
import { build } from "vite";

const root = process.cwd();
const dist = path.join(root, "dist");
const outDir = path.join(root, "standalone");
const outFile = path.join(outDir, "index.html");

await build({ root, logLevel: "warn" });

let html = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const scriptSrc = html.match(/<script[^>]*src="([^"]+\.js)"[^>]*><\/script>/)?.[1];
const styleHref = html.match(/<link[^>]*href="([^"]+\.css)"[^>]*>/)?.[1];

if (!scriptSrc || !styleHref) {
  throw new Error("cannot find built script/stylesheet in dist/index.html");
}

const readDistFile = (url) => {
  const relative = url.replace(/^\//, "");
  return fs.readFileSync(path.join(dist, relative), "utf8");
};

let js = readDistFile(scriptSrc);
let css = readDistFile(styleHref);

const mimeByExt = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const dataUris = new Map();
let assetCount = 0;

for (const dir of ["media", "fonts"]) {
  const fullDir = path.join(dist, dir);
  if (!fs.existsSync(fullDir)) continue;

  for (const name of fs.readdirSync(fullDir)) {
    const file = path.join(fullDir, name);
    if (!fs.statSync(file).isFile()) continue;

    const mime = mimeByExt[path.extname(name).toLowerCase()];
    if (!mime) continue;

    const base64 = fs.readFileSync(file).toString("base64");
    dataUris.set(`/${dir}/${name}`, `data:${mime};base64,${base64}`);
    assetCount += 1;
  }
}

for (const [url, dataUri] of dataUris) {
  html = html.split(url).join(dataUri);
  js = js.split(url).join(dataUri);
  css = css.split(url).join(dataUri);
}

const leftovers = [...`${html}\n${js}\n${css}`.matchAll(/(?:src|href|url\()["']?(\/(?:media|fonts)\/[^"')\s]+)/g)]
  .map((match) => match[1])
  .filter((value, index, all) => all.indexOf(value) === index);

if (leftovers.length) {
  throw new Error("unresolved public assets: " + leftovers.join(", "));
}

const escapedCss = css.replace(/<\/style/gi, "<\\/style");
const escapedJs = js.replace(/<\/script/gi, "<\\/script");

html = html.replace(
  styleHref
    ? new RegExp(`<link[^>]*href="${styleHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`)
    : /$^/,
  () => `<style>${escapedCss}</style>`,
);
html = html.replace(
  scriptSrc
    ? new RegExp(`<script[^>]*src="${scriptSrc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*></script>`)
    : /$^/,
  "",
);
html = html.replace(/<\/body>/i, () => `<script>${escapedJs}</script>\n</body>`);

if (
  html.includes(`src="${scriptSrc}"`) ||
  html.includes(`href="${styleHref}"`) ||
  html.includes(scriptSrc) ||
  html.includes(styleHref)
) {
  throw new Error("standalone HTML still references external build files");
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html, "utf8");

const sizeMb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(`[standalone] ${path.relative(root, outFile)}`);
console.log(`[standalone] inlined assets: ${assetCount}`);
console.log(`[standalone] size: ${sizeMb} MB`);
