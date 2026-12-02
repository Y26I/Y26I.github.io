import { useEffect, useRef, useState } from "react";
import { Layers3, Map, Leaf, Droplets, ChartNoAxesCombined, LockKeyhole, Menu, X, Search, SlidersHorizontal, Compass, Check, Download, ZoomIn, LayoutGrid, List, Crosshair } from "lucide-react";
import Brand from "./brand";
import SpatialAtlas from "./spatial-atlas";
import MapPreview from "./map-preview";
import { MapCollection } from "./map-collection";
import { copyrightText, type BrandSettings } from "../lib/brand-settings";
import {categories, fileUrl, imageUrl, formatBytes, type Project} from "../lib/portfolio";

const disciplineDetails=[
  {Icon:Map,short:"GIS & Cartography",text:"Spatial questions. Thoughtful maps. Clear communication."},
  {Icon:Leaf,short:"Biodiversity & Environmental Science",text:"Living systems, habitats and environmental change."},
  {Icon:Droplets,short:"Climate & Hydrology",text:"Connections between atmosphere, water and landscapes."},
  {Icon:ChartNoAxesCombined,short:"Scientific Computing & Data Visualization",text:"Reproducible analysis and accessible scientific stories."},
];
export default function Portfolio({initialSettings:settings,initialProjects}:{initialSettings:BrandSettings;initialProjects:Project[]}) {
  const projects = initialProjects;
  const [category,setCategory]=useState("All projects"),[search,setSearch]=useState(""),[menu,setMenu]=useState(false),[selected,setSelected]=useState<Project|null>(null);
  const [primaryFigure,setPrimaryFigure]=useState<string|undefined>();
  function openProject(project:Project,fileId?:string){setPrimaryFigure(fileId);setSelected(project);}
  const dialog=useRef<HTMLDialogElement>(null);
  const [view,setView]=useState<"grid"|"list">("grid");
  useEffect(()=>{if(selected&&!dialog.current?.open)dialog.current?.showModal();},[selected]);
  const visible=projects.filter(p=>(category==="All projects"||p.category===category)&&`${p.title} ${p.summary} ${p.software} ${p.location}`.toLowerCase().includes(search.toLowerCase()));
  function close(){dialog.current?.close();setSelected(null);setPrimaryFigure(undefined);}
  return <div className="portfolio-site">
    <div className="reading-progress" aria-hidden="true"/>
    <header className="site-header"><div className="container header-inner"><Brand settings={settings}/><nav aria-label="Main navigation" className={menu?"open":""}><a href="#work" onClick={()=>setMenu(false)}>Selected work</a><a href="#focus" onClick={()=>setMenu(false)}>Areas of focus</a><a href="#approach" onClick={()=>setMenu(false)}>Approach</a></nav><a className="studio-link" href="./studio/index.html"><LockKeyhole size={15}/><span>Owner studio</span></a><button className="icon-button menu-button" aria-label={menu?"Close navigation":"Open navigation"} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
    <main id="main-content">
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-copy"><div className="eyebrow"><Crosshair size={15}/>SELECTED CARTOGRAPHY</div><h1 id="hero-title">Maps of a<br/><em>changing world.</em></h1><p className="hero-intro">Geospatial and environmental work, from regional cartography to biodiversity mapping.</p>{projects[0]&&<div className="featured-reference"><span>Featured project</span><button type="button" onClick={()=>openProject(projects[0])}>{projects[0].title}</button></div>}<div className="hero-actions"><a className="button primary" href="#work"><Layers3 size={17}/>Explore the work</a><a className="button secondary" href="#focus"><Compass size={17}/>Areas of focus</a></div><div className="hero-topics"><span><MountainIcon/>Land</span><span><Droplets size={14}/>Water</span><span><Leaf size={14}/>Living systems</span></div></div>
        {projects.length ? <MapCollection projects={projects} onOpen={openProject}/> : <SpatialAtlas/>}
      </section>
      <section className="work-section container" id="work" aria-labelledby="work-title"><div className="section-heading"><div><div className="eyebrow">THE PORTFOLIO</div><h2 id="work-title">Selected work</h2><p>Explore projects through their maps, methods and context.</p></div><span className="count-label">{projects.length} approved {projects.length===1?"project":"projects"}</span></div>
        <div className="gallery-toolbar"><div className="filter-tabs" role="group" aria-label="Filter projects by category">{["All projects",...categories].map(c=><button key={c} onClick={()=>setCategory(c)} aria-pressed={category===c} className={category===c?"active":""}>{c}</button>)}</div><div className="gallery-utilities"><label className="project-search"><Search size={17}/><input aria-label="Search projects" placeholder="Search projects" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button className="icon-button" aria-label="Clear search" onClick={()=>setSearch("")}><X size={15}/></button>}</label><div className="gallery-view-toggle" role="group" aria-label="Gallery layout"><button aria-label="Grid layout" aria-pressed={view==="grid"} onClick={()=>setView("grid")}><LayoutGrid size={17}/><span>Grid</span></button><button aria-label="List layout" aria-pressed={view==="list"} onClick={()=>setView("list")}><List size={18}/><span>List</span></button></div></div></div>
        {visible.length?<div className={`project-grid ${view==="list"?"list-view":""}`}>{visible.map(p=><button className="project-card" key={p.id} onClick={()=>openProject(p)}><div className="project-cover">{p.coverId?<img src={imageUrl(p.coverId)} alt={`Cover for ${p.title}`} loading="lazy"/>:<Map size={40}/>}<span className="cover-open"><ZoomIn size={17}/>View project</span></div><div className="project-card-content"><div className="card-meta"><span>{p.category}</span>{p.date&&<span>{p.date}</span>}</div><h3>{p.title}</h3><p>{p.summary}</p><div className="project-tags"><span className={p.origin==="Practice demonstration"?"tag practice":"tag"}>{p.origin}</span></div></div></button>)}</div>:<div className="gallery-empty"><div className="empty-map-icon"><Map size={32} strokeWidth={1.25}/><span/></div><h3>{search||category!=="All projects"?"No projects match this view.":"A considered collection, in the making."}</h3><p>{projects.length?"Try another category or a different search.":"Finished projects will appear here once they have been reviewed and approved."}</p>{(search||category!=="All projects")?<button className="text-button" onClick={()=>{setSearch("");setCategory("All projects");}}>View all projects</button>:<span className="empty-note"><Check size={14}/>Clear methods. Credited sources. Honest limitations.</span>}</div>}
        <div className="evidence-note"><SlidersHorizontal size={17}/><p>Open a project for full-size maps and methods. Selected portfolio editions are available as watermarked PDFs.</p></div>
      </section>
      <section className="focus-strip" id="focus"><div className="container"><div className="section-label">CONNECTED DISCIPLINES</div><div className="disciplines">{disciplineDetails.map(({Icon,short,text})=><a href="#work" onClick={()=>setCategory(short)} className="discipline" key={short}><span className="discipline-icon"><Icon size={23} strokeWidth={1.5}/></span><h3>{short}</h3><p>{text}</p><span className="discipline-explore">Explore category</span></a>)}</div></div></section>
      <section className="approach-section" id="approach"><div className="container approach-layout"><div><div className="eyebrow">A THOUGHTFUL APPROACH</div><h2>Beyond the map.<br/><em>Into the context.</em></h2><p>A useful map makes complex information legible. A useful project also makes its assumptions visible.</p></div><div className="approach-list"><div><Compass size={22} strokeWidth={1.4}/><article><h3>Start with a clear question</h3><p>Connect the spatial analysis to the environmental question it is meant to explore.</p></article></div><div><Layers3 size={22} strokeWidth={1.4}/><article><h3>Make the method visible</h3><p>Document the workflow, tools, source data and contribution behind each result.</p></article></div><div><Search size={22} strokeWidth={1.4}/><article><h3>Keep the interpretation honest</h3><p>Show uncertainty and limitations alongside the result. Give practice work its own clear label.</p></article></div></div></div></section>
      {projects.length>0&&<section className="terrain-footnote container"><details><summary><Layers3 size={19}/>Explore the interactive terrain illustration</summary><SpatialAtlas/></details></section>}
    </main>
    <footer className="site-footer"><div className="container"><Brand settings={settings}/><div className="footer-attribution">{settings.authorAttribution&&<p className="author-line">{settings.authorAttribution}</p>}<p className="copyright-line">{copyrightText(settings)}</p></div><a href="./studio/index.html"><LockKeyhole size={14}/>Owner access</a></div></footer>
    <dialog aria-label={selected?.title??"Project details"} className="project-dialog" ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close();}}><button className="dialog-close icon-button" aria-label="Close project" onClick={close}><X/></button>{selected&&<ProjectDetails project={selected} primaryFigure={primaryFigure}/>}</dialog>
  </div>;
}

function MountainIcon(){return <svg viewBox="0 0 18 18" width="14" height="14" fill="none" aria-hidden="true"><path d="M2 14L7 5L10 10L12 7L16 14H2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>;}

export function ProjectDetails({project:p,primaryFigure}:{project:Project;primaryFigure?:string}) {
  const images=p.files.filter(f=>f.hasPreview);
  const lead=images.find(file=>file.id===(primaryFigure??p.coverId))??images[0];
  const notes=(id:string)=>p.figures?.find(figure=>figure.fileId===id);
  const mapTitle=(id:string,name:string)=>notes(id)?.label??name.replace(/\.[^.]+$/,"");
  const supporting=images.filter(file=>file.id!==lead?.id);
  const downloads=p.files.filter(f=>f.mime==="application/pdf"&&f.publicDownload);
  return <article className="project-detail">
    <div className="eyebrow">{p.category}</div>
    <h2>{p.title}</h2>
    <div className="project-tags">
      <span className={p.origin==="Practice demonstration"?"tag practice":"tag"}>{p.origin}</span>
      {p.location&&<span className="tag">{p.location}</span>}{p.date&&<span className="tag">{p.date}</span>}
    </div>
    <p className="detail-summary">{p.summary}</p>
    {lead&&<figure className="lead-map"><MapPreview src={imageUrl(lead.id)} title={mapTitle(lead.id,lead.name)} cover/>{notes(lead.id)?.caption&&<figcaption>{notes(lead.id)?.caption}</figcaption>}</figure>}
    {supporting.length>0&&<section className="map-gallery related-plates"><h3>Companion figures</h3><div>{supporting.map(f=><figure key={f.id}><MapPreview src={imageUrl(f.id)} title={mapTitle(f.id,f.name)}/><figcaption><strong>{mapTitle(f.id,f.name)}</strong>{notes(f.id)?.caption&&<span>{notes(f.id)?.caption}</span>}</figcaption></figure>)}</div></section>}
    {downloads.length>0&&<section className="downloads"><h3>Portfolio PDF</h3>{downloads.map(f=><a key={f.id} href={fileUrl(f.id)} download={f.name}><span><Download size={18}/><strong>{f.name}</strong></span><small>{formatBytes(f.size)}</small></a>)}</section>}
    <div className="detail-body">{[["Project overview",p.description],["Contribution",p.role],["Methods",p.methods],["Software & tools",p.software],["Data sources & permissions",p.sources],["Limitations & uncertainty",p.limitations]].filter(([,v])=>v).map(([label,value])=><section key={label}><h3>{label}</h3><p className="preserve-lines">{value}</p></section>)}</div>
  </article>;
}
