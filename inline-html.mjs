import fs from "fs";
import path from "path";

const outDir = path.join(process.cwd(), "out");
const htmlPath = path.join(outDir, "index.html");
let html = fs.readFileSync(htmlPath, "utf-8");

// 1. Inline CSS <link> tags
html = html.replace(
  /<link[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
  (match, href) => {
    const filePath = path.join(outDir, href.replace(/^\//, ""));
    if (fs.existsSync(filePath)) {
      const css = fs.readFileSync(filePath, "utf-8");
      return `<style>\n${css}\n</style>`;
    }
    return match;
  }
);

// 2. Inline JS <script src> tags
const scriptRegex = /<script\s+([^>]*?)src=["']([^"']+)["']([^>]*?)><\/script>/gi;
html = html.replace(scriptRegex, (match, beforeSrc, src, afterSrc) => {
  const filePath = path.join(outDir, src.replace(/^\//, ""));
  if (!fs.existsSync(filePath)) return match;

  const js = fs.readFileSync(filePath, "utf-8");
  const attrs = (beforeSrc + " " + afterSrc).trim();
  const keptAttrs = [];
  if (/async/i.test(attrs)) keptAttrs.push("async");
  if (/noModule/i.test(attrs)) keptAttrs.push("nomodule");
  const idMatch = attrs.match(/id=["']([^"']+)["']/);
  if (idMatch) keptAttrs.push(`id="${idMatch[1]}"`);
  const attrStr = keptAttrs.length > 0 ? " " + keptAttrs.join(" ") : "";
  return `<script${attrStr}>${js}</script>`;
});

// 3. Inline font preloads
html = html.replace(
  /<link[^>]*rel=["']preload["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
  (match, href) => {
    const filePath = path.join(outDir, href.replace(/^\//, ""));
    if (!fs.existsSync(filePath)) return "";
    const ext = path.extname(filePath);
    const data = fs.readFileSync(filePath);
    const b64 = data.toString("base64");
    const mimeMap = { ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf" };
    const mime = mimeMap[ext] || "application/octet-stream";
    return match.replace(href, `data:${mime};base64,${b64}`);
  }
);

// 4. Inline favicon
html = html.replace(
  /<link[^>]*rel=["']icon["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
  (match, href) => {
    const realPath = href.split("?")[0].replace(/^\//, "");
    const filePath = path.join(outDir, realPath);
    if (!fs.existsSync(filePath)) return match;
    const data = fs.readFileSync(filePath);
    const b64 = data.toString("base64");
    return match.replace(href, `data:image/x-icon;base64,${b64}`);
  }
);

// 5. Remove remaining preload links
html = html.replace(
  /<link[^>]*rel=["']preload["'][^>]*\/?>/gi,
  (match) => match.includes("data:") ? match : ""
);

const outPath = path.join(process.cwd(), "preview.html");
fs.writeFileSync(outPath, html, "utf-8");
console.log(`Single HTML file created: ${outPath}`);
console.log(`Size: ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(1)} MB`);
