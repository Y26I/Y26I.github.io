import {useRef,useState} from "react";
import {Maximize2,X,Plus,Minus,Expand,Image as ImageIcon} from "lucide-react";

export default function MapPreview({src,title,cover=false}:{src:string;title:string;cover?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
  const [zoom,setZoom]=useState(1),[dragging,setDragging]=useState(false);
  function open(){setZoom(1);dialog.current?.showModal();}
  function reset(){setZoom(1);if(stage.current){stage.current.scrollLeft=0;stage.current.scrollTop=0;}}
  return <>
    <button className={cover?"detail-hero map-preview-button":"map-preview-button"} onClick={open} aria-label={`Enlarge ${title}`}><img src={src} alt={title} loading={cover?"eager":"lazy"}/><span><Maximize2 size={15}/>Explore map</span></button>
    <dialog className="image-inspector" aria-label={`Map viewer: ${title}`} ref={dialog} onCancel={e=>e.stopPropagation()} onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}} onClose={()=>{drag.current=null;setDragging(false);}}>
      <header className="image-inspector-toolbar"><div className="inspector-title"><ImageIcon size={18}/><span>{title}</span></div><div className="inspector-actions"><button className="icon-button" aria-label="Zoom out of map" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,z-.5))}><Minus size={18}/></button><output aria-live="polite">{Math.round(zoom*100)}%</output><button className="icon-button" aria-label="Zoom in on map" disabled={zoom>=3} onClick={()=>setZoom(z=>Math.min(3,z+.5))}><Plus size={18}/></button><button className="icon-button" aria-label="Fit map to screen" onClick={reset}><Expand size={18}/></button><button className="icon-button inspector-close" aria-label="Close map viewer" onClick={()=>dialog.current?.close()}><X size={21}/></button></div></header>
      <div className={`image-inspector-stage ${zoom>1?"is-zoomed":""} ${dragging?"is-dragging":""}`} ref={stage} tabIndex={0} role="region" aria-label="Map image. Zoom with the buttons; drag or scroll to pan when enlarged." onPointerDown={e=>{if(zoom>1&&e.pointerType==="mouse"&&e.button===0&&stage.current){drag.current={x:e.clientX,y:e.clientY,left:stage.current.scrollLeft,top:stage.current.scrollTop};stage.current.setPointerCapture(e.pointerId);setDragging(true);}}} onPointerMove={e=>{if(drag.current&&stage.current){stage.current.scrollLeft=drag.current.left-(e.clientX-drag.current.x);stage.current.scrollTop=drag.current.top-(e.clientY-drag.current.y);}}} onPointerUp={e=>{drag.current=null;setDragging(false);if(stage.current?.hasPointerCapture(e.pointerId))stage.current.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;setDragging(false);}}>
        <div className="image-inspector-content" style={{width:`${zoom*100}%`}}><img src={src} alt={title} draggable={false}/></div>
      </div>
      <footer className="image-inspector-footer"><span>Portfolio image preview</span><span>{zoom>1?"Drag or scroll to explore":"Use the zoom controls to inspect detail"}</span></footer>
    </dialog>
  </>;
}
