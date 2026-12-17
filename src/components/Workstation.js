import { followLight, studioLight } from "./studioLight";
import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function landscape(ctx, t, night) {
  const sky = ctx.createLinearGradient(0,0,0,115);
  sky.addColorStop(0, night ? "#080f31" : "#361e69");
  sky.addColorStop(.6, night ? "#2656ae" : "#fc546f");
  sky.addColorStop(1, night ? "#52ffde" : "#ffbc65");
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,240,180);
  function rect(color,x,y,w,h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x),Math.floor(y),w,h);
  }
  for (let i=0;i<62;i++) {
    ctx.globalAlpha = .6+.4*Math.sin(i+t*2);
    rect("#fff", (i*137+t*2)%240, i*i*31%81, i%3?1:2, 1);
  }
  ctx.globalAlpha = 1;
  for(let y=-34;y<=34;y++) {
    const w = Math.round(Math.sqrt(1156-y*y));
    if(y<0 || (y+Math.floor(t*3))%5>0) rect(night?"#cafffc":"#fff7ad",129-w,72+y,w*2,1);
  }
  for(let j=0;j<3;j++) {
    for(let x=0;x<240;x+=2) {
      const u=x+t*(j+1)*2+j*42;
      const y=95+j*10-Math.abs(x-125)*.23+12*Math.sin(u*.06)+4*Math.cos(u*.17)+2*Math.sin(u*.44);
      rect(["#854482","#412868","#171834"][j],x,y,2,135-y);
    }
  }
  rect("#141431",0,119,240,61);
  for(let i=0;i<280;i++) {
    const y=i*43%61;
    const x=(i*89+Math.sin(t*1.6+i)*7)%240;
    rect(Math.abs(x-129)<(13+y*.37) ? (night?"#73ffe9":"#ff9569") : "#533c86",x,119+y,2+i%10,1);
  }
  for(let y=0;y<180;y+=3) rect("#14093430",0,y,240,1);
}

export default function Workstation({ night, toggleScheme }) {
  const ref = useRef(null);

  useEffect(()=>{
    const canvas=ref.current;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const display=document.createElement("canvas");
    display.width=240;
    display.height=180;
    const ctx=display.getContext("2d");
    let renderer;
    try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}); }
    catch {
      landscape(ctx,0,canvas.dataset.night==="true");
      canvas.style.background="center / 80% auto no-repeat url("+display.toDataURL()+")";
      canvas.parentElement.disabled=true;
      return;
    }
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-3.55,3.55,3.35,-3.35,.1,60);
    camera.position.set(0,4.2,14);
    camera.lookAt(0,-.16,0);
    const rig=new T.Group();
    scene.add(rig);
    const ivory=0xe6dcc6, graphite=0x242332, orange=0xff5929;
    function box(color,w,h,d,x,y,z,r=.04) {
      const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color}));
      mesh.position.set(x,y,z);
      rig.add(mesh);
      return mesh;
    }
    box(0x958b82,3.4,.22,2.4,0,-1.62,-.54);
    box(ivory,3.98,.83,2.95,0,-1.14,-.4,.12);
    box(0x92877a,2.9,.26,2,0,-.65,-.4);
    box(0xbdb4aa,3.26,2.66,2.3,0,.98,-.65,.32);
    box(ivory,3.85,3.1,.94,0,.99,.58,.21);
    box(0x726966,3.46,2.65,.23,0,1.04,1,.16);
    box(graphite,3.31,2.52,.23,0,1.04,1.04,.17);
    const texture=new T.CanvasTexture(display);
    texture.colorSpace=T.SRGBColorSpace;
    texture.magFilter=T.NearestFilter;
    const screen=box(0,3.08,2.28,.19,0,1.04,1.1,.095);
    screen.material.dispose();
    screen.material=new T.MeshBasicMaterial({map:texture});
    box(graphite,1.5,.28,.05,.95,-1.1,1.08);
    box(0x090816,1.22,.065,.06,.93,-1.08,1.11);
    box(orange,.25,.12,.08,1.48,-1.28,1.11);
    box(orange,.3,.28,.06,-1.6,-1.13,1.09);
    for(let i=0;i<10;i++) box(graphite,.05,.27,.04,-1.24+i*.1,-1.13,1.08);
    for(let i=0;i<13;i++) box(graphite,.024,.72,.045,1.634,1.5,-1.28+i*.115);
    box(0xb7ada0,3.88,.21,1.32,-.18,-1.59,2.14,.08);
    for(let row=0;row<5;row++) for(let i=0;i<15;i++){
      if(row===4 && i>3 && i<11) continue;
      box((i===0&&row===0)||(i===14&&row===2)?orange:row===0||i===0||i===14?0x685f62:ivory,
        row===4&&i===3?1.9:.218,.135,.202,-1.86+i*.24+(row===4&&i===3?.84:0),-1.44,1.67+row*.23,.026);
    }
    box(ivory,.55,.3,.84,2.32,-1.53,2,.14);
    box(graphite,.035,.02,.28,2.32,-1.38,1.82);
    const cord=new T.CatmullRomCurve3([[2.32,-1.57,1.8],[2.65,-1.69,.75],[2.5,-1.68,-.6],[1.6,-1.68,-1]].map(p=>new T.Vector3(...p)));
    rig.add(new T.Mesh(new T.TubeGeometry(cord,40,.035,8),new T.MeshStandardMaterial({color:graphite})));
    scene.add(new T.HemisphereLight(0xfffaff,0x8979ae,1.65));
    const key=new T.DirectionalLight(0xffebce,2.1);
    key.position.set(-4,6,3);
    scene.add(key);
    const rim=new T.DirectionalLight(0x968aff,2.5);
    rim.position.set(4,4,-4);
    scene.add(rim);
    const studio=studioLight(key,rim);
    rig.children.forEach(mesh=>{
      if (mesh===screen) studio.coat(mesh.material,.14);
      else {
        mesh.material.roughness=.54;
        studio.coat(mesh.material,.046);
      }
    });
    const phosphor=new T.PointLight(0x70defe,1.35,3.8,2);
    phosphor.position.set(0,.15,1.75);
    rig.add(phosphor);
    const unfollow=followLight(studio.aim);
    let frame,visible=false,x=0,y=0,last=-100;
    rig.rotation.y=-.44;
    function draw(ms) {
      const t=motion.matches?0:ms/1000;
      rig.rotation.y+=(-.44+.08*Math.sin(t*.65)+x-rig.rotation.y)*.07;
      rig.rotation.x+=(y-rig.rotation.x)*.07;
      rig.position.y=.075*Math.sin(t*1.45);
      if(ms-last>50 || motion.matches){
        phosphor.color.setHex(canvas.dataset.night==="true"?0x70defe:0xff8364);
        landscape(ctx,t,canvas.dataset.night==="true");
        texture.needsUpdate=true;
        last=ms;
      }
      renderer.render(scene,camera);
      if(visible && !motion.matches) frame=requestAnimationFrame(draw);
    }
    function refresh(){
      cancelAnimationFrame(frame);
      if(visible) draw(performance.now());
    }
    function resize(){
      renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));
      renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      refresh();
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
    observer.observe(canvas);
    const sizes=new ResizeObserver(resize);
    sizes.observe(canvas);
    canvas.onpointermove=e=>{
      if(motion.matches || e.pointerType==="touch") return;
      x=(e.offsetX/canvas.clientWidth-.5)*.8;
      y=(e.offsetY/canvas.clientHeight-.5)*.4;
    };
    canvas.onpointerleave=()=>{x=0;y=0;};
    const changes=new MutationObserver(refresh);
    changes.observe(canvas,{attributes:true,attributeFilter:["data-night"]});
    motion.addEventListener("change",refresh);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      changes.disconnect();
      motion.removeEventListener("change",refresh);
      canvas.onpointerleave=canvas.onpointermove=null;
      unfollow();
      rig.remove(phosphor);
      rig.children.forEach(m=>{m.geometry.dispose();m.material.dispose();});
      texture.dispose();
      renderer.dispose();
    };
  },[]);
  return <button type="button" className="workstation" aria-label="Mode sombre du site" aria-pressed={night} onClick={toggleScheme}>
    <canvas ref={ref} data-night={night} />

  </button>;
}
