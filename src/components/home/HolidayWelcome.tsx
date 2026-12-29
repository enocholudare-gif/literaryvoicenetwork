"use client";
import { useEffect, useState, useRef } from "react";
import { BookOpen, ArrowRight } from "lucide-react";

function celebrate(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  let frame = 0;
  const start = performance.now();
  const bursts = [[.14,.2],[.83,.19],[.9,.72],[.08,.68],[.35,.09],[.75,.22],[.1,.4],[.82,.78],[.55,.12]].map(([x,y],i)=>({
    x,y, delay:i*.54, color:["#ffce65","#fff5d2","#ff827b","#71eac9"][i%4],
    sparks:Array.from({length:100},(_,j)=>{
      const speed=.28+Math.random()*.77;
      return {dx:Math.cos(j*2.4)*speed,dy:Math.sin(j*2.4)*speed,life:.85+Math.random()*.85};
    })
  }));
  const draw = (now:number)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
      pen.setTransform(ratio,0,0,ratio,0,0);
    }
    pen.clearRect(0,0,w,h);
    pen.globalCompositeOperation="lighter";
    const radius=Math.min(w*.32,h*.28,260);
    for(const b of bursts){
      const t=(now-start)/1000-b.delay;
      if(t<-.4||t>1.7) continue;
      const x=w*b.x,y=h*b.y;
      if(t<0){
        pen.fillStyle=b.color;
        pen.globalAlpha=.8;
        pen.fillRect(x,y+h*t*t*3,2,12);
        continue;
      }
      const tail=Math.max(0,t-.055);
      const d=radius*(1-Math.exp(-2.4*t)),back=radius*(1-Math.exp(-2.4*tail));
      pen.strokeStyle=b.color;
      pen.lineWidth=1.8;
      for(const p of b.sparks){
        if(t>=p.life) continue;
        pen.globalAlpha=(1-t/p.life)**1.3;
        pen.beginPath();
        pen.moveTo(x+p.dx*back,y+p.dy*back+radius*.32*tail*tail);
        pen.lineTo(x+p.dx*d,y+p.dy*d+radius*.32*t*t);
        pen.stroke();
      }
    }
    if(now-start<6000) frame=requestAnimationFrame(draw);
  };
  frame=requestAnimationFrame(draw);
  return ()=>cancelAnimationFrame(frame);
}

export function HolidayWelcome(){
  const dialog=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [year,setYear]=useState(0);
  useEffect(()=>{
    const date=new Date(), month=date.getMonth(), day=date.getDate();
    if(!((month===11 && day>=20)||(month===0 && day<=7))) return;
    const next=date.getFullYear()+(month===11?1:0);
    try { if(sessionStorage.getItem("lvn-holiday-"+next)) return; } catch {}
    setYear(next);
  },[]);
  useEffect(()=>{
    const el=dialog.current;
    if(!year || !el || !el.showModal) return;
    el.showModal();
    try { sessionStorage.setItem("lvn-holiday-"+year,"1"); } catch {}
    const previous=document.documentElement.style.overflow;
    document.documentElement.style.overflow="hidden";
    const timer=window.setTimeout(()=>setYear(0),6000);
    const stop=canvas.current && !matchMedia("(prefers-reduced-motion: reduce)").matches
      ? celebrate(canvas.current) : undefined;
    return ()=>{
      clearTimeout(timer);
      stop?.();
      document.documentElement.style.overflow=previous;
      el.close();
    };
  },[year]);
  if(!year) return null;
  return (
    <dialog ref={dialog} aria-labelledby="lvn-greeting" onCancel={()=>setYear(0)}
      style={{position:"fixed",inset:0,width:"100%",maxWidth:"100%",height:"100dvh",maxHeight:"100%",margin:0,border:0,padding:0,color:"#ffe3a0",background:"radial-gradient(ellipse at 50% 115%,#533221,#151932 47%,#050716 88%)"}}>
      <canvas ref={canvas} aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}/>
      <div style={{position:"relative",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",minHeight:"100%",padding:"24px 12px",background:"radial-gradient(ellipse at center,#090c20cb,transparent 68%)"}}>
        <BookOpen size={38} strokeWidth={1.3} aria-hidden="true"/>
        <p style={{fontSize:"clamp(10px,2.5vw,13px)",letterSpacing:".22em",marginTop:12}}>LITERARY VOICES NETWORK</p>
        <h2 id="lvn-greeting" style={{fontFamily:"var(--font-serif),Georgia,serif",fontSize:"clamp(28px,min(9vw,12vh),106px)",lineHeight:1.14,letterSpacing:"-.035em",margin:"4vh 0 0",color:"#fff8e6"}}>
          Merry Christmas<br/><em style={{color:"#ffda83"}}>&amp; Happy New Year</em>
        </h2>
        <p style={{margin:"2vh 0",fontSize:"clamp(22px,5vh,44px)",letterSpacing:".2em",fontFamily:"var(--font-serif),Georgia,serif"}}>✧ {year} ✧</p>
        <p style={{color:"#f7eddf",margin:"0 auto 4vh",fontSize:"clamp(14px,2vw,18px)"}}>Here’s to another year of stories worth sharing.</p>
        <button type="button" onClick={()=>setYear(0)} className="inline-flex items-center gap-3 rounded-full bg-[#ffdb87] px-6 py-3 text-sm font-bold text-[#191329] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          Enter website <ArrowRight size={18} aria-hidden="true"/>
        </button>
      </div>
    </dialog>
  );
}
