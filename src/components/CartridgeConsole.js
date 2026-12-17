import { followLight, studioLight } from "./studioLight";
import { useEffect, useRef } from "react";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { covers } from "./cartridgeArt";

function dispose(root) {
  const materials = new Set();
  root.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    materials.add(node.material);
  });
  materials.forEach(m => m.dispose());
}

export default function CartridgeConsole({ index, title }) {
  const canvasRef = useRef(null);
  const control = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-4,4,3,-3,.1,50);
    camera.position.set(3.2,3.8,14);
    camera.lookAt(0,.1,0);
    const key = new T.DirectionalLight(0xffefd8,2.4);
    key.position.set(-4,6,5);
    const rim = new T.DirectionalLight(0xbbaaff,3.5);
    rim.position.set(3,4,-3);
    scene.add(key,rim,new T.HemisphereLight(0xfffaff,0x927cbb,1.8));
    const studio = studioLight(key,rim);
    let renderer, cart, decal, accent, loading=false, visible=false, disposed=false;
    let current=-1, target=0, frame, start=0, tilt=0;
    const textures = new Map();
    const size = () => {
      if (!renderer) return;
      const w=Math.max(canvas.clientWidth,1), h=Math.max(canvas.clientHeight,1);
      renderer.setSize(w,h,false);
      const half=Math.max(3,3.1*h/w);
      camera.top=half;
      camera.bottom=-half;
      camera.right=half*w/h;
      camera.left=-camera.right;
      camera.updateProjectionMatrix();
      if (cart && current>=0 && visible) renderer.render(scene,camera);
    };
    function swap() {
      current=target;
      decal.material.map=textures.get(current);
      decal.material.needsUpdate=true;
      accent.color.set(covers[current].accent);
      canvas.classList.add("loaded");
    }
    function draw(now) {
      if (disposed || !visible || !cart || !textures.has(target)) return;
      const t=reduced.matches ? 1 : Math.min(1,(now-start)/930);
      // Lift straight out of the socket before turning the label edge-on.
      const lift=Math.min(t/.29,1);
      const turn=T.MathUtils.smoothstep(t,.25,.64);
      const drop=T.MathUtils.smoothstep(t,.67,1);
      if (current<0 || (turn>=.5 && current!==target)) swap();
      cart.position.y=1.19*(lift*(2-lift)-drop);
      cart.rotation.y=Math.PI*(turn-(turn>=.5?1:0)) + tilt*(1-drop)*.22;
      renderer.render(scene,camera);
      if (t<1) frame=requestAnimationFrame(draw);
    }
    function play(next) {
      target=next;
      cancelAnimationFrame(frame);
      if (!cart || !visible) return;
      if (!textures.has(next)) {
        new T.TextureLoader().load(covers[next].url, texture=>{
          if (disposed || textures.has(next)) { texture.dispose(); return; }
          texture.colorSpace=T.SRGBColorSpace;
          texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
          textures.set(next,texture);
          if (target===next) play(next);
        },undefined,()=>canvas.classList.remove("loaded"));
        return;
      }
      start=performance.now();
      frame=requestAnimationFrame(draw);
    }
    function init() {
      if (loading) return;
      loading=true;
      try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}); }
      catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
      size();
      new GLTFLoader().load("/ressources/models/cartridge.glb", ({scene:model})=>{
        if (disposed) { dispose(model); return; }
        cart=model.getObjectByName("Cartridge");
        scene.add(model);
        model.traverse(node=>{ if (node.material?.name==="Accent") accent=node.material; });
        decal=new T.Mesh(new T.PlaneGeometry(2.62,1.77),new T.MeshBasicMaterial());
        decal.position.set(0,.104,.324);
        cart.add(decal);
        model.traverse(node => {
          if (node.isMesh) studio.coat(node.material,node===decal ? .17 : .085);
        });
        play(target);
      },undefined,()=>canvas.classList.remove("loaded"));
    }
    const unfollow=followLight((x,y)=>{
      studio.aim(x,y);
      if (visible && current>=0 && performance.now()-start>=930) renderer.render(scene,camera);
    });
    control.current=play;
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if (visible) { init(); play(target); }
      else cancelAnimationFrame(frame);
    },{threshold:.18});
    const sizes=new ResizeObserver(size);
    sizes.observe(canvas);
    observer.observe(canvas);
    const replay=()=>play(target);
    reduced.addEventListener("change",replay);
    canvas.onpointermove=e=>{ tilt=e.offsetX/canvas.clientWidth-.5; };
    return ()=>{
      disposed=true;
      unfollow();
      control.current=null;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      observer.disconnect();
      reduced.removeEventListener("change",replay);
      canvas.onpointermove=null;
      textures.forEach(texture=>texture.dispose());
      dispose(scene);
      renderer?.dispose();
    };
  },[]);
  useEffect(()=>{control.current?.(index);},[index]);
  return <button className="console-stage" type="button" aria-label={`Rejouer l’insertion de la cartouche ${title}`}
    onClick={()=>control.current?.(index)}>
    <canvas ref={canvasRef} aria-hidden="true"/>
    <img alt="" src={covers[index].url}/>
  </button>;
}
