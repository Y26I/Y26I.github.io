"use strict";
const el = id => document.getElementById(id);
const categories = ["GIS & Cartography", "Biodiversity & Environmental Science", "Climate & Hydrology", "Scientific Computing & Data Visualization"];
const origins = ["Coursework project", "Practice demonstration", "Independent project", "Collaborative project"];
const fields = [
  ["title", "Project title"], ["category", "Category", categories], ["origin", "Project type", origins],
  ["summary", "Short summary", "long"], ["description", "Project description", "long"],
  ["role", "Contribution", "long"], ["location", "Region / study area"], ["date", "Project date"],
  ["methods", "Methods", "long"], ["software", "Software & tools"], ["sources", "Data sources & permissions", "long"],
  ["limitations", "Limitations & uncertainty", "long"], ["status", "Project status", ["draft", "in-progress", "finished"]]
];
const brandFields = [["brandName","Brand name"], ["subtitle","Portfolio subtitle"], ["authorAttribution","Public author attribution"],
  ["watermarkText","Watermark text (blank uses © and the studio name)"],["watermarkDefault","Apply watermark to new image previews by default","check"]];
let catalog, directory, catalogFile, originalText, selected;
let changed = false;
let busy = false;

function message(text, isError = false) {
  el("message").classList.toggle("error", isError);
  el("message").textContent = text;
}
function dirty() {
  changed = true;
  el("save").disabled = false;
  message("Unsaved local changes.");
}
function currentProject() { return catalog.projects.find(p => p.id === selected); }
function newNode(tag, text = "", cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(label, action, cls = "button secondary small") {
  const node = newNode("button", label, cls);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}
function displayFields(container, config, values, onEdit) {
  container.replaceChildren();
  for (const [key, caption, kind] of config) {
    const label = newNode("label", caption);
    let input;
    if (Array.isArray(kind)) {
      input = newNode("select");
      for (const name of kind) input.add(new Option(name, name));
    } else {
      input = newNode(kind === "long" ? "textarea" : "input");
      if (kind === "long") input.rows = 3;
    }
    if (kind === "check") {
      label.className = "checkbox-label";
      input.type = "checkbox";
      input.checked = values[key] === true;
      label.prepend(input);
    } else {
      input.value = values[key] || "";
      label.append(input);
    }
    input.addEventListener("input", () => {
      values[key] = kind === "check" ? input.checked : input.value;
      dirty();
      onEdit(key);
    });
    container.append(label);
  }
}
function unapprove(p) {
  p.approved = false;
  el("approval").textContent = "Approve finished project";
  renderList();
}
function renderList() {
  const list = el("project-list");
  list.replaceChildren();
  catalog.projects.forEach((p, i) => {
    const row = newNode("div", "", "owner-row");
    row.append(button(p.title || "Untitled project", () => {selected = p.id; renderProject();}, "owner-title text-button"));
    row.append(newNode("small", p.approved && p.status === "finished" ? "Approved" : p.status));
    for (const [label, step] of [["Earlier", -1], ["Later", 1]]) {
      const other = i + step;
      const move = button(label, () => {
        [catalog.projects[i],catalog.projects[other]] = [catalog.projects[other],catalog.projects[i]];
        dirty(); renderList();
      });
      move.disabled = other < 0 || other >= catalog.projects.length;
      row.append(move);
    }
    list.append(row);
  });
}
function renderFiles(p) {
  const list = el("file-list");
  list.replaceChildren();
  for (const f of p.files) {
    const row = newNode("div", "", "owner-row");
    row.append(newNode("strong", f.name));
    if (f.hasPreview) {
      const cover = button(f.id === p.coverId ? "Cover" : "Use as cover", () => {
        p.coverId = f.id; dirty(); unapprove(p); renderFiles(p);
      });
      cover.disabled = f.id === p.coverId;
      row.append(cover);
    } else if (f.mime === "application/pdf") {
      const label = newNode("label","Allow PDF download");
      const toggle = newNode("input"); toggle.type = "checkbox"; toggle.checked = f.publicDownload;
      toggle.onchange = () => {f.publicDownload = toggle.checked; dirty(); unapprove(p);};
      label.prepend(toggle); row.append(label);
    }
    row.append(button("Remove", () => {
      if (!confirm("Remove this display file from the project?")) return;
      p.files = p.files.filter(other => other.id !== f.id);
      p.figures = (p.figures || []).filter(g => g.fileId !== f.id);
      if (p.coverId === f.id) p.coverId = p.files.find(other => other.hasPreview)?.id || null;
      dirty(); unapprove(p); renderFiles(p);
    }, "text-button danger"));
    list.append(row);
  }
}
function renderProject() {
  const p = currentProject();
  el("project-editor").hidden = !p;
  if (!p) return;
  const title = () => {el("project-heading").textContent = p.title || "New project";};
  title();
  displayFields(el("project-fields"), fields, p, () => {title(); unapprove(p);});
  el("watermark").checked = catalog.settings.watermarkDefault !== false;
  el("approval").textContent = p.approved ? "Withdraw approval" : "Approve finished project";
  renderFiles(p);
}
async function writeFile(handle, data) {
  const writer = await handle.createWritable();
  try { await writer.write(data); await writer.close(); }
  catch (error) { await writer.abort().catch(() => {}); throw error; }
}
async function action(work) {
  if (busy) return;
  busy = true;
  const workspace = el("workspace");
  workspace.inert = true; el("open").disabled = true; el("save").disabled = true;
  try { await work(); }
  catch (error) { if (error.name !== "AbortError") message(error.message, true); }
  finally {busy = false; workspace.inert = false; el("open").disabled = false; el("save").disabled = !changed;}
}
el("open").onclick = () => action(async () => {
  if (!window.showDirectoryPicker) throw Error("Open this file locally in desktop Chrome or Edge, or edit content/portfolio.json directly.");
  if (changed && !confirm("Discard unsaved edits and open another working copy?")) return;
  const dir = await window.showDirectoryPicker({mode: "readwrite"});
  const handle = await dir.getFileHandle("portfolio.json").catch(() => {throw Error("Choose the content folder that contains portfolio.json.");});
  const source = await (await handle.getFile()).text();
  const value = JSON.parse(source);
  if (!value.settings?.brandName || !Array.isArray(value.projects)) throw Error("This catalog could not be opened.");
  directory = dir; catalogFile = handle; originalText = source; catalog = value; selected = undefined; changed = false;
  el("workspace").hidden = false; el("owner-brand").textContent = catalog.settings.brandName;
  displayFields(el("brand-fields"), brandFields, catalog.settings, key => {
    el("owner-brand").textContent = catalog.settings.brandName;
    if (key === "watermarkDefault") el("watermark").checked = catalog.settings.watermarkDefault;
  });
  renderList(); renderProject(); message("Working copy opened.");
});
el("save").onclick = () => action(async () => {
  if (!catalog.settings.brandName.trim() || !catalog.settings.subtitle.trim()) throw Error("Enter a brand name and subtitle before saving.");
  if ((await (await catalogFile.getFile()).text()) !== originalText) throw Error("The catalog changed on disk. Reopen the folder before saving.");
  const text = JSON.stringify(catalog, null, 2) + "\n";
  await writeFile(catalogFile, text);
  originalText = text; changed = false; message("Saved locally. Run npm run build to refresh the deployable docs folder.");
});
el("new").onclick = () => {
  const p = Object.fromEntries(fields.map(([key]) => [key, ""]));
  Object.assign(p, {id:"project-"+crypto.randomUUID(), category:categories[0], origin:"Practice demonstration", status:"draft", files:[], figures:[], coverId:null, approved:false});
  catalog.projects.push(p); selected = p.id; dirty(); renderList(); renderProject();
};
el("delete-project").onclick = () => {
  const p = currentProject();
  if (!confirm("Remove this project from the catalog?")) return;
  catalog.projects = catalog.projects.filter(other => other.id !== p.id);
  selected = undefined; dirty(); renderList(); renderProject();
};
el("approval").onclick = () => {
  const p = currentProject();
  if (p.approved) {dirty(); unapprove(p); return;}
  const required = ["title","summary","description","methods","software","sources","limitations"];
  if (p.status !== "finished" || required.some(k => !p[k]?.trim()) || !p.files.some(f => f.id === p.coverId && f.hasPreview)) {
    message("Complete the project details, select a cover and set the status to finished before approval.", true); return;
  }
  if (!confirm("Approve this finished project, its display images and selected PDFs for visitors?")) return;
  p.approved = true; dirty(); renderList(); renderProject();
};
el("add-files").onchange = event => {
  const files = Array.from(event.target.files);
  event.target.value = "";
  action(async () => {
    const p = currentProject();
    for (const file of files) {
      const isImage = ["image/png","image/jpeg","image/webp"].includes(file.type);
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isImage && !isPdf) throw Error("Select a display image or a PDF edition.");
      const data = isImage ? await StudioPreview.createPortfolioPreview(file, catalog.settings, el("watermark").checked) : file;
      if (!isImage && !((await data.slice(0,5).text()) === "%PDF-")) throw Error("The selected file is not a PDF.");
      const id = (isImage ? "map-" : "pdf-") + crypto.randomUUID();
      const dir = await directory.getDirectoryHandle(isImage ? "maps" : "downloads", {create:true});
      await writeFile(await dir.getFileHandle(id + (isImage ? ".png" : ".pdf"), {create:true}), data);
      p.files.push({id, name:isImage ? file.name.replace(/\.[^.]*$/, "")+".png" : file.name, mime:isImage ? "image/png" : "application/pdf",
        size:data.size, hasPreview:isImage, publicDownload:false});
      if (!p.coverId && isImage) p.coverId = id;
      dirty(); unapprove(p); renderFiles(p);
    }
  });
};
window.addEventListener("beforeunload", event => { if (changed) {event.preventDefault(); event.returnValue = "";} });
