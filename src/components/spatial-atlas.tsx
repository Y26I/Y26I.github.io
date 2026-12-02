import {useState,type CSSProperties} from "react";
import {Layers3,Mountain,Droplets,Grid2X2,Plus,Minus,RotateCcw,ScanLine,Check} from "lucide-react";

export default function SpatialAtlas(){
  const [layers,setLayers]=useState({contours:true,water:true,grid:true});
  const [perspective,setPerspective]=useState(true),[zoom,setZoom]=useState(1);
  const layerItems=[{key:"contours",label:"Contours",Icon:Mountain},{key:"water",label:"Waterways",Icon:Droplets},{key:"grid",label:"Reference grid",Icon:Grid2X2}] as const;
  const active=Object.values(layers).filter(Boolean).length;
  function reset(){setLayers({contours:true,water:true,grid:true});setPerspective(true);setZoom(1);}
  return <figure className="spatial-atlas" aria-label="Interactive cartographic design illustration">
    <div className="atlas-toolbar"><span className="atlas-title"><Layers3 size={17}/><strong>Spatial perspective</strong></span><span className="atlas-demo-label">DESIGN STUDY</span></div>
    <div className={`atlas-scene ${perspective?"is-perspective":"is-plan"}`}>
      <div className="atlas-orbit orbit-one" aria-hidden="true"/><div className="atlas-orbit orbit-two" aria-hidden="true"/>
      <div className="atlas-edge-label" aria-hidden="true">LANDSCAPE · FLOW · CONNECTION</div>
      <div className="atlas-map-stack" style={{"--atlas-zoom":zoom} as CSSProperties}>
        <div className="atlas-slab slab-back" aria-hidden="true"/><div className="atlas-slab slab-middle" aria-hidden="true"/>
        <div className="atlas-map-plane"><img className="atlas-layer atlas-surface" src="./media/design/atlas-surface.svg" alt="Synthetic landscape base"/>{layerItems.map(({key})=><img key={key} className={`atlas-layer atlas-${key} ${layers[key]?"":"layer-hidden"}`} src={`./media/design/atlas-${key}.svg`} alt="" aria-hidden="true"/>)}<div className="atlas-map-target" aria-hidden="true"><span/><span/></div></div>
      </div>
      <div className="atlas-view-switch" role="group" aria-label="Illustration view"><button aria-pressed={!perspective} onClick={()=>setPerspective(false)}>Plan</button><button aria-pressed={perspective} onClick={()=>setPerspective(true)}>Perspective</button></div>
      <div className="atlas-north" aria-label="Illustrative north marker"><span>N</span><svg viewBox="0 0 22 30" fill="none" aria-hidden="true"><path d="M11 2L19 27L11 21L3 27L11 2Z" stroke="currentColor" strokeWidth="1.2"/><path d="M11 2V21L3 27L11 2Z" fill="currentColor"/></svg></div>
      <div className="atlas-layer-panel"><div className="atlas-panel-heading"><span><Layers3 size={13}/>MAP LAYERS</span><span>{active} / 3</span></div>{layerItems.map(({key,label,Icon})=><button key={key} aria-pressed={layers[key]} onClick={()=>setLayers(s=>({...s,[key]:!s[key]}))}><Icon size={15}/><span>{label}</span><span className="atlas-layer-check">{layers[key]&&<Check size={11}/>}</span></button>)}</div>
      <div className="atlas-zoom-controls" role="group" aria-label="Illustration zoom"><button aria-label="Zoom in on illustration" disabled={zoom>=1.5} onClick={()=>setZoom(z=>Math.min(1.5,Math.round((z+.1)*10)/10))}><Plus size={17}/></button><button aria-label="Zoom out of illustration" disabled={zoom<=.8} onClick={()=>setZoom(z=>Math.max(.8,Math.round((z-.1)*10)/10))}><Minus size={17}/></button><button aria-label="Reset illustration" onClick={reset}><RotateCcw size={15}/></button></div>
      <div className="atlas-coordinate-mark" aria-hidden="true"><ScanLine size={15}/><span>A LAYERED WAY<br/>OF SEEING</span></div>
    </div>
    <figcaption><span><span className="atlas-caption-rule"/>Synthetic terrain · design illustration</span><span aria-live="polite">{Math.round(zoom*100)}%</span></figcaption>
  </figure>;
}
