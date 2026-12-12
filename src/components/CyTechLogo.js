import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export default function CyTechLogo({ scheme }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch { return; }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-4, 4, 2.25, -2.25, .1, 40);
    camera.position.z = 15;
    const key = new THREE.DirectionalLight(0xfff8ec, 2);
    key.position.set(-3, 5, 6);
    const edge = new THREE.DirectionalLight(0xadcaff, 3);
    edge.position.set(4, 2, -2);
    scene.add(key, edge, new THREE.HemisphereLight(0xffffff, 0xaaaaff, 1.65));
    const sequence = ["Outer sweep","Sky","Deep blue","C","Y","Separator","T","E","C tech","H"];
    const parts = [];
    let model, frame, start, visible = false, disposed = false, pointer = 0;
    function draw(now) {
      if (!visible || !model || disposed) return;
      const t = reduced.matches ? 0 : (now - start) / 1000;
      parts.forEach(({mesh, z, delay}) => {
        const remaining = reduced.matches ? 0 : Math.pow(1 - THREE.MathUtils.clamp((t-delay)/.55,0,1), 3);
        mesh.position.z = z + remaining * 1.4;
        mesh.scale.setScalar(1 - remaining * .25);
        mesh.visible = remaining < 1;
      });
      const angle = reduced.matches ? 0 : -.19 + Math.sin(t * .95) * .23 + pointer;
      model.rotation.y += (angle - model.rotation.y) * .12;
      model.rotation.x = reduced.matches ? 0 : .09 * Math.cos(t * 1.2);
      renderer.render(scene, camera);
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (visible && model) frame = requestAnimationFrame(draw);
    }
    function paint() {
      parts.forEach(({mesh}) => {
        if (mesh.material.name === "Graphite") {
          mesh.material.color.setHex(canvas.dataset.scheme === "dark" ? 0xe7eaff : 0x363648);
        }
      });
      refresh();
    }
    function release(object) {
      object?.traverse(child => {
        if (child.isMesh) { child.geometry.dispose(); child.material.dispose(); }
      });
    }
    new GLTFLoader().load("/ressources/models/cytech.glb", ({scene: logo}) => {
      if (disposed) { release(logo); return; }
      model = logo;
      model.traverse(mesh => {
        if (mesh.isMesh) parts.push({mesh, z: mesh.position.z, delay: Math.max(0, sequence.indexOf(mesh.name.replace(/_/g, " "))) * .045});
      });
      scene.add(model);
      start = performance.now();
      canvas.classList.add("ready");
      paint();
    }, undefined, () => { /* Keep the original artwork as a fallback. */ });
    const theme = new MutationObserver(paint);
    theme.observe(canvas, { attributes:true, attributeFilter:["data-scheme"] });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { start = performance.now(); pointer = 0; }
      refresh();
    }, { threshold: .12 });
    observer.observe(canvas);
    const sizes = new ResizeObserver(() => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      refresh();
    });
    sizes.observe(canvas);
    canvas.onpointermove = e => { pointer = (e.offsetX / canvas.clientWidth - .5) * .72; };
    canvas.onpointerleave = () => { pointer = 0; };
    reduced.addEventListener("change", refresh);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      sizes.disconnect();
      reduced.removeEventListener("change", refresh);
      canvas.onpointermove = canvas.onpointerleave = null;
      release(model);
      renderer.dispose();
    };
  }, []);
  return <div className="cy-logo" role="img" aria-label="Logo CY Tech en 3D">
    <canvas ref={ref} data-scheme={scheme} aria-hidden="true" />
    <img src="/ressources/cytech-logo.png" alt="" />
  </div>;
}
