import { studioLight } from "./studioLight";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { logoPixels } from "./logoPixels";

export default function CyTechLogo({ scheme }) {
  const ref = useRef(null);
  const anchor = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const slot = anchor.current;
    const section = slot.closest(".section");
    const scroller = section.closest(".content");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
    } catch { return; }
    const pixels = logoPixels(renderer);
    const scene = new THREE.Scene();
    // Extra space around the logo lets the fragments travel beyond its outline.
    const camera = new THREE.OrthographicCamera(-5.4,5.4,3.0375,-3.0375,.1,40);
    camera.position.z = 15;
    const key = new THREE.DirectionalLight(0xfff8ec,2);
    key.position.set(-3,5,6);
    const edge = new THREE.DirectionalLight(0xadcaff,3);
    edge.position.set(4,2,-2);
    scene.add(key,edge,new THREE.HemisphereLight(0xffffff,0xaaaaff,1.65));

    const studio = studioLight(key,edge);
    let model, frame, last, disposed = false;
    let active = false, previous = Infinity, direction = 1, progress = 0;
    let aimX = 0, aimY = 0;
    function schedule() {
      if (model && !disposed && frame == null) frame = requestAnimationFrame(draw);
    }
    function place() {
      const rect = slot.getBoundingClientRect();
      canvas.style.left = rect.left + rect.width/2 + "px";
      canvas.style.top = rect.top + rect.height/2 + "px";
    }
    function resize() {
      const width = Math.max(1,Math.round(slot.clientWidth*1.45));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
      renderer.setSize(width,Math.round(width*9/16));
      sync();
    }
    function sync() {
      const offset = (scroller.scrollTop-section.offsetTop)/Math.max(scroller.clientHeight,1);
      const distance = Math.abs(offset);
      // Start on approach. At departure hold the last screen position so the
      // lower part of the mark doesn't scroll away before it breaks up.
      if (!active && (distance < .012 || (distance < .34 && distance < previous))) {
        if (progress === 0) direction = offset > 0 ? 1 : -1;
        active = true;
      } else if (active && distance > .012 && distance > previous) {
        active = false;
        direction = offset > 0 ? 1 : -1;
      }
      previous = distance;
      if (active) place();
      if (active || progress > 0) schedule();
    }
    function draw(now) {
      frame = null;
      const dt = last == null ? 16 : Math.min(48,now-last);
      last = now;
      if (reduced.matches) progress = active ? 1 : 0;
      else progress = THREE.MathUtils.clamp(progress + (active ? dt/1100 : -dt/430),0,1);
      canvas.hidden = progress === 0;
      if (!progress) { last = null; return; }
      const ease = 1-Math.exp(-dt/115);
      const rotation = model.rotation;
      rotation.x = reduced.matches ? 0 : rotation.x+(aimX-rotation.x)*ease;
      rotation.y = reduced.matches ? 0 : rotation.y+(aimY-rotation.y)*ease;
      studio.aim(rotation.y/.49,-rotation.x/.31);
      pixels.render(scene,camera,progress,direction);
      const moving = Math.abs(aimX-rotation.x)+Math.abs(aimY-rotation.y)>.0005;
      if (!reduced.matches && (moving || progress<1)) schedule();
      else last = null;
    }
    function move(event) {
      if (event.pointerType === "touch" || reduced.matches) return;
      aimY = (event.clientX/window.innerWidth-.5)*.98;
      aimX = (event.clientY/window.innerHeight-.5)*.62;
      if (active) schedule();
    }
    function reset() {
      aimX = aimY = 0;
      schedule();
    }
    function paint() {
      model?.traverse(mesh => {
        if (mesh.material?.name === "Graphite") {
          mesh.material.color.setHex(canvas.dataset.scheme === "dark" ? 0xe7eaff : 0x363648);
        }
      });
      if (active) schedule();
    }
    function release(object) {
      object?.traverse(child => {
        if (child.isMesh) { child.geometry.dispose(); child.material.dispose(); }
      });
    }
    new GLTFLoader().load("/ressources/models/cytech.glb", ({scene:logo}) => {
      if (disposed) { release(logo); return; }
      model = logo;
      model.traverse(mesh => {
        if (mesh.isMesh) studio.coat(mesh.material,mesh.material.name==="Graphite" ? .19 : .29);
      });
      scene.add(model);
      slot.classList.add("ready");
      paint();
      sync();
    }, undefined, () => { /* Keep the original artwork as a fallback. */ });
    const theme = new MutationObserver(paint);
    theme.observe(canvas,{attributes:true,attributeFilter:["data-scheme"]});
    const sizes = new ResizeObserver(resize);
    sizes.observe(slot);
    sizes.observe(section);
    scroller.addEventListener("scroll",sync,{passive:true});
    section.addEventListener("scroll",sync,{passive:true});
    window.addEventListener("pointermove",move,{passive:true});
    window.addEventListener("blur",reset);
    document.documentElement.addEventListener("pointerleave",reset);
    reduced.addEventListener("change",reset);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      theme.disconnect();
      sizes.disconnect();
      scroller.removeEventListener("scroll",sync);
      section.removeEventListener("scroll",sync);
      window.removeEventListener("pointermove",move);
      window.removeEventListener("blur",reset);
      document.documentElement.removeEventListener("pointerleave",reset);
      reduced.removeEventListener("change",reset);
      release(model);
      pixels.dispose();
      renderer.dispose();
    };
  }, []);
  return <div ref={anchor} className="cy-logo" role="img" aria-label="Logo CY Tech en 3D">
    {createPortal(<canvas hidden ref={ref} className="cy-pixels" data-scheme={scheme} aria-hidden="true" />, document.body)}
    <img src="/ressources/cytech-logo.png" alt="" />
  </div>;
}
