import { renderToString, renderToStaticMarkup } from "react-dom/server";
import { LockKeyhole } from "lucide-react";
import Brand from "./components/brand";
import Portfolio from "./components/portfolio";
import { copyrightText, type BrandSettings } from "./lib/brand-settings";
import { imageUrl, fileUrl, type Project } from "./lib/portfolio";

type Catalog = {settings: BrandSettings; projects: Project[]};

function documentHtml(title: string, content: string, nested = false) {
  const relative = nested ? "../" : "./";
  const safeTitle = title.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive, noimageindex">
<meta name="googlebot" content="noindex, nofollow, noarchive, noimageindex">
<meta name="referrer" content="no-referrer">
<meta name="description" content="Maps, environmental science and scientific computing. A considered space for geospatial projects and transparent methods.">
<title>${safeTitle}</title>
<link rel="icon" href="${relative}media/design/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${relative}assets/styles/globals.css">
<link rel="stylesheet" href="${relative}assets/styles/portfolio-polish.css">
</head><body class="antialiased">${content}</body></html>\n`;
}

function AccessibleMaps({projects}: {projects: Project[]}) {
  return <section className="container work-section" aria-label="Map files and project notes">
    {projects.map(p => <article key={p.id}><h2>{p.title}</h2><p>{p.origin}</p><p>{p.description}</p>
      <ul>{p.files.map(f => <li key={f.id}>{f.hasPreview
        ? <a href={imageUrl(f.id)}>{p.figures?.find(g => g.fileId === f.id)?.label ?? f.name}</a>
        : <a href={fileUrl(f.id)} download={f.name}>{f.name}</a>}</li>)}</ul>
      <dl>{[["Contribution",p.role],["Methods",p.methods],["Software",p.software],["Data sources",p.sources],["Limitations",p.limitations]].filter(([,v]) => v).map(([k,v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </article>)}
  </section>;
}

export function renderHome(catalog: Catalog) {
  const { settings, projects } = catalog;
  const markup = renderToString(<Portfolio initialSettings={settings} initialProjects={projects}/>);
  const json = JSON.stringify(catalog).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026");
  const fallback = renderToStaticMarkup(<AccessibleMaps projects={projects}/>);
  return documentHtml(settings.brandName + " · " + settings.subtitle,
    `<div id="portfolio">${markup}</div><noscript>${fallback}</noscript>
<script type="application/json" id="portfolio-data">${json}</script>
<script defer src="./assets/scripts/portfolio.js"></script>`);
}

export function renderStudio(settings: BrandSettings) {
  const markup = renderToStaticMarkup(<>
    <header className="site-header"><div className="container header-inner"><Brand studio settings={settings}/><a href="../index.html" className="text-button">View portfolio</a></div></header>
    <main className="access-gate"><div className="gate-icon"><LockKeyhole size={29} strokeWidth={1.3}/></div>
      <div className="eyebrow">PRIVATE OWNER STUDIO</div><h1>A space to shape<br/><em>your portfolio.</em></h1>
      <p>To edit projects and manage display files, open the private owner studio in your local copy of the portfolio.</p>
      <a className="button primary" href="../index.html">Return to portfolio</a><small>{copyrightText(settings)}</small>
    </main></>);
  return documentHtml("Owner studio · " + settings.brandName, markup, true);
}
