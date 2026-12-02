import { hydrateRoot } from "react-dom/client";
import Portfolio from "./components/portfolio";
import type { BrandSettings } from "./lib/brand-settings";
import type { Project } from "./lib/portfolio";

const root = document.getElementById("portfolio");
const data = document.getElementById("portfolio-data")?.textContent;
if (root && data) {
  const catalog = JSON.parse(data) as { settings: BrandSettings; projects: Project[] };
  hydrateRoot(root, <Portfolio initialSettings={catalog.settings} initialProjects={catalog.projects}/>);
}
