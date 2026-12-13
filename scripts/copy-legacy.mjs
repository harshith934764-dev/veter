import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outputDir = path.join(root, "out");
const excluded = new Set([
  ".git", ".github", ".next", "node_modules", "out", "app",
  "components", "lib", "scripts", "public", "backend", "frontend", "veter-ai-api",
  "package.json", "package-lock.json", "tsconfig.json", "next.config.ts",
  "postcss.config.mjs", ".gitignore", "README.md", "index.html",
]);

await mkdir(outputDir, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (excluded.has(entry.name) || entry.name.startsWith("next-env")) continue;
  const source = path.join(root, entry.name);
  const options = { recursive: true, force: true };
  // Render publishes `out/`; copy legacy pages after Next.js export,
  // so a fresh build includes them without relying on a previous build cache.
  await cp(source, path.join(outputDir, entry.name), options);
}
console.log("Legacy VETER pages and assets copied into out/.");

// Add the shared directory to standalone pages without changing game canvases.
for (const name of await readdir(root)) {
  if (!name.endsWith(".html") || name === "index.html") continue;
  const target = path.join(outputDir, name);
  let page = await readFile(target, "utf8");
  if (!page.includes("premium.css") && !["veteros.html","veter-ai.html","contact.html","privacy.html","terms.html"].includes(name)) continue;
  const trigger = '<button type="button" class="v-find" data-directory aria-label="Search VETER"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>';
  page = page.replaceAll(">\\n  <script", ">\n  <script");
  page = page.replace("</head>",'<link rel="stylesheet" href="/directory.css"><script defer src="/directory.js"></script></head>');
  if (name === "veter-ai.html") page = page.replace('<nav class="guest-links">', '$&<button type="button" data-directory>Search VETER</button>');
  else page = page.replace("</nav>", trigger + "</nav>");
  await writeFile(target, page);
}
await import("./job-snapshot.mjs");

const {copyFile: copyPdfAsset}=await import("node:fs/promises");
await copyPdfAsset("node_modules/pdfjs-dist/legacy/build/pdf.min.mjs","out/resume-pdf.mjs");
await copyPdfAsset("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs","out/resume-worker.mjs");
