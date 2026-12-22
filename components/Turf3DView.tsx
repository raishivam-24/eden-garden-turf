'use client';
import {useEffect,useRef,useState} from 'react';
export function Turf3DView(){
 const frame=useRef<HTMLIFrameElement>(null);
 const [height,setHeight]=useState(1050);
 useEffect(()=>{
  const receive=(event:MessageEvent)=>{
   if(event.source!==frame.current?.contentWindow||event.data?.type!=='eden-3d-pitch-height')return;
   const value=Number(event.data.height);
   if(Number.isFinite(value)){const mobile=window.matchMedia('(max-width: 640px)').matches;setHeight(Math.max(mobile?420:760,Math.min(value,2400)));}
  };
  window.addEventListener('message',receive);
  return()=>window.removeEventListener('message',receive);
 },[]);
 return <section id="facilities" className="turf-3d-section"><iframe ref={frame} title="Eden Garden Turf interactive 3D view" src="/3d-view-of-turf.html" className="turf-3d-frame" style={{height}} loading="lazy" allow="autoplay"/></section>;
}
