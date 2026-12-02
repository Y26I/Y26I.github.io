import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const content = path.join(root, "content");
const result = path.join(root, "docs");
const stage = await fs.mkdtemp(path.join(root, ".build-"));
const next = path.join(stage, "docs");
const requiredText = ["title", "category", "origin", "summary", "description", "methods", "software", "sources", "limitations"];
const optionalText = ["role", "location", "date"];
const identifiers = new Set();
const categories = ["GIS & Cartography", "Biodiversity & Environmental Science", "Climate & Hydrology", "Scientific Computing & Data Visualization"];
const origins = ["Independent project", "Collaborative project", "Practice demonstration", "Coursework project"];

function uniqueId(value) {
  if (typeof value !== "string" || !/^[a-z0-9][a-z0-9_-]{0,119}$/.test(value) || identifiers.has(value)) {
    throw Error("Invalid or duplicate project or display file ID: " + value);
  }
  identifiers.add(value);
  return value;
}

function pickSettings(s) {
  if (!s || !s.brandName?.trim() || !s.subtitle?.trim()) throw Error("Brand and subtitle are required.");
  return {brandName: s.brandName, subtitle: s.subtitle, authorAttribution: String(s.authorAttribution || "")};
}

async function publicFile(f) {
  const preview = f.hasPreview === true && f.mime === "image/png";
  const pdf = f.publicDownload === true && f.mime === "application/pdf";
  if (!preview && !pdf) return null;
  const id = uniqueId(f.id);
  const folder = preview ? "maps" : "downloads";
  const filename = id + (preview ? ".png" : ".pdf");
  const buffer = await fs.readFile(path.join(content, folder, filename));
  const validHeader = preview
    ? buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    : buffer.subarray(0, 5).toString() === "%PDF-";
  if (!validHeader) throw Error("File content does not match its display format: " + filename);
  await fs.writeFile(path.join(next, "media", folder, filename), buffer);
  return {id, name: String(f.name), mime: f.mime, size: buffer.length, hasPreview: preview, publicDownload: pdf};
}

function publicFigure(figure, images) {
  if (!images.has(figure.fileId)) return null;
  const {fileId, label, caption, page, crop} = figure;
  if (!Array.isArray(page) || page.length !== 2 || !page.every(n => Number.isFinite(n) && n > 0) ||
      !Array.isArray(crop) || crop.length !== 4 || !crop.every((n,i) => Number.isFinite(n) && (i < 2 ? n >= 0 : n > 0))) {
    throw Error("Invalid figure dimensions for " + fileId);
  }
  return {fileId, label: String(label), caption: String(caption || ""), page, crop};
}

async function publicCatalog() {
  const source = JSON.parse(await fs.readFile(path.join(content, "portfolio.json"), "utf8"));
  const settings = pickSettings(source.settings);
  const projects = [];
  for (const p of source.projects) {
    if (p.approved !== true || p.status !== "finished") continue;
    const id = uniqueId(p.id);
    if (!requiredText.every(k => typeof p[k] === "string" && p[k].trim()) || !categories.includes(p.category) || !origins.includes(p.origin)) {
      throw Error("Check the required project text, category and type for " + id);
    }
    const files = [];
    for (const f of p.files) {
      const file = await publicFile(f);
      if (file) files.push(file);
    }
    const imageIds = new Set(files.filter(f => f.hasPreview).map(f => f.id));
    if (!imageIds.has(p.coverId)) throw Error("An approved project needs a public cover: " + id);
    const figures = (p.figures || []).map(f => publicFigure(f, imageIds)).filter(Boolean);
    const text = Object.fromEntries([...requiredText, ...optionalText].map(k => [k, String(p[k] || "")]));
    projects.push({...text, id, coverId: p.coverId, status: "finished", approved: true, files, figures});
  }
  return {settings, projects};
}

try {
  for (const dir of ["assets/scripts", "assets/styles", "media/maps", "media/downloads", "media/design", "studio"]) {
    await fs.mkdir(path.join(next, dir), {recursive: true});
  }
  const catalog = await publicCatalog();
  for (const filename of ["globals.css", "portfolio-polish.css"]) {
    await fs.copyFile(path.join(root, "src/styles", filename), path.join(next, "assets/styles", filename));
  }
  for (const filename of ["favicon.svg", "atlas-surface.svg", "atlas-water.svg", "atlas-grid.svg", "atlas-contours.svg"]) {
    await fs.copyFile(path.join(root, "src/design", filename), path.join(next, "media/design", filename));
  }

  const common = {bundle: true, jsx: "automatic", logLevel:"warning", define: {"process.env.NODE_ENV": '"production"'}};
  await build({...common, entryPoints:[path.join(root,"src/client.tsx")], platform:"browser", format:"iife", target:"es2020",
    minify:true, legalComments:"none", outfile:path.join(next,"assets/scripts/portfolio.js")});
  await build({...common, entryPoints:[path.join(root,"src/lib/image-preview.ts")], platform:"browser", format:"iife",
    globalName:"StudioPreview", outfile:path.join(root,"owner/image-preview.js")});
  const renderer = path.join(stage,"render.cjs");
  await build({...common, entryPoints:[path.join(root,"src/render.tsx")], platform:"node", format:"cjs", packages:"external", outfile:renderer});
  const {renderHome,renderStudio} = createRequire(import.meta.url)(renderer);
  await fs.writeFile(path.join(next,"index.html"), renderHome(catalog));
  await fs.writeFile(path.join(next,"studio/index.html"), renderStudio(catalog.settings));
  await fs.writeFile(path.join(next,"robots.txt"), "User-agent: *\nDisallow: /\n");
  await fs.writeFile(path.join(next,".nojekyll"), "");
  const licenseBlocks = [];
  for (const name of ["react", "react-dom", "scheduler", "lucide-react"]) {
    licenseBlocks.push(name + "\n\n" + await fs.readFile(path.join(root,"licenses",name+".txt"),"utf8"));
  }
  await fs.writeFile(path.join(next,"assets/third-party-licenses.txt"), licenseBlocks.join("\n\n"));

  const previous = path.join(stage,"previous-docs");
  const hadPrevious = await fs.stat(result).then(() => true, e => {if(e.code === "ENOENT") return false; throw e;});
  if (hadPrevious) await fs.rename(result, previous);
  try {
    await fs.rename(next, result);
  } catch (error) {
    if (hadPrevious) await fs.rename(previous, result);
    throw error;
  }
  console.log("Built " + catalog.projects.length + " approved projects in docs/.");
} finally {
  await fs.rm(stage,{recursive:true, force:true});
}
