import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import "dotenv/config";
import { build } from "esbuild";

/** Web3Forms emails pilot requests to the address this key was created with. It is public by design. */
const PILOT_FORM_KEY = process.env.PILOT_FORM_KEY?.trim() || "6f61e9d1-e03f-4e90-8133-d9f227ad59a7";

/** Builds Kasa as one HTML file with no server: html/kasa.html */
const root = path.resolve(import.meta.dirname, "..");
const temp = mkdtempSync(path.join(tmpdir(), "kasa-"));
const css = path.join(temp, "out.css");
execFileSync("npx", ["@tailwindcss/cli", "-i", "src/app/globals.css", "-o", css, "--minify"], { cwd: root, stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32" });

const js = await build({
  entryPoints: [path.join(root, "standalone/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", charset: "utf8", legalComments: "none", logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"', __PILOT_FORM_KEY__: JSON.stringify(PILOT_FORM_KEY) },
  alias: { "next/link": path.join(root, "standalone/link.tsx") },
  tsconfig: path.join(root, "tsconfig.json"),
});

const EXT = "U+0100-017F,U+0186,U+0189,U+0190-0192,U+0194,U+01B2,U+0254,U+0256,U+025B,U+0263,U+028B,U+0300-0304,U+1E00-1EFF,U+20B5";
const face = (family, file, weight, range) =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(path.join(root, "standalone/fonts", file)).toString("base64")}) format("woff2");${range ? `unicode-range:${range}` : ""}}`;
const fonts = [
  face("Noto Sans Variable", "noto-sans.woff2", "100 900"),
  face("Noto Sans Variable", "noto-sans-ext.woff2", "100 900", EXT),
  face("Unbounded Variable", "unbounded.woff2", "200 900"),
  face("Unbounded Variable", "unbounded-ext.woff2", "200 900", EXT),
].join("");
const icon = Buffer.from(readFileSync(path.join(root, "src/app/icon.svg"))).toString("base64");

const html = `<!DOCTYPE html>
<html lang="en-GH" class="antialiased">
<head>
<meta charset="utf-8">
<title>Kasa voice AI</title>
<meta name="claude:search" content="Kasa is a voice AI demo for mobile money and bank customer service in Ghana. Pick Asante Twi, Fante, Ga, Ewe, Pidgin or Ghanaian English, then play a sample call, type or speak, and read and hear the reply. It has a landing page, a call screen and a call dashboard in deep green and gold with a woven kente voice meter.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b4431">
<link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${fonts}${readFileSync(css, "utf8")}</style>
</head>
<body>
<div id="root" class="flex min-h-dvh flex-col"></div>
<noscript>Turn on JavaScript to use Kasa.</noscript>
<script>${js.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>
</body>
</html>
`;
mkdirSync(path.join(root, "html"), { recursive: true });
writeFileSync(path.join(root, "html/kasa.html"), html);
rmSync(temp, { recursive: true });
console.log(`html/kasa.html, ${Math.round(html.length / 1024)} KB`);
