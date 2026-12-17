import { studioLight } from "./studioLight";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Leave white around the UV rectangle so that the enamel extends past the mark.
function printLogo(image) {
  const paper = document.createElement("canvas");
  paper.width = paper.height = 384;
  const ctx = paper.getContext("2d");
  ctx.fillStyle = "#fffaf1";
  ctx.fillRect(0,0,384,384);
  ctx.drawImage(image,64,64,256,256);
  const texture = new T.CanvasTexture(paper);
  // glTF UVs already use the top-left image origin.
  texture.flipY = false;
  texture.colorSpace = T.SRGBColorSpace;
  texture.repeat.set(2/3,2/3);
  texture.offset.set(1/6,1/6);
  return texture;
}

export function mountPins(root) {
  const abort = new AbortController();
  const listen = (target,type,fn) => target.addEventListener(type,fn,{signal:abort.signal});
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const camera = new T.OrthographicCamera(-1.32,1.32,1.32,-1.32,.1,20);
  camera.position.z = 6;
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff0d7,2.1);
  key.position.set(-2,4,5);
  const edge = new T.DirectionalLight(0xcddeff,2.1);
  edge.position.set(4,-2,1);
  scene.add(key,edge,new T.HemisphereLight(0xffffff,0xdbbcff,1.18));
  const studio = studioLight(key,edge);
  const pivot = new T.Group();
  scene.add(pivot);
  const materials = new Set();
  const pins = Array.from(root.querySelectorAll("button"), (button,index) => ({
    button, image:button.querySelector("img"), ctx:button.querySelector("canvas").getContext("2d"),
    direction:index%2 ? 1 : -1, x:0, y:0, pitch:.14, yaw:0, dirty:true,
  }));
  let visible = false, frame, last, renderer, model;

  function schedule() {
    if (frame == null && visible && renderer) frame = requestAnimationFrame(draw);
  }
  function update(pin) {
    pin.dirty = true;
    schedule();
  }
  function draw(now) {
    frame = null;
    const ease = reduced.matches ? 1 : 1-Math.exp(-Math.min(50,now-(last ?? now-16))/80);
    last = now;
    for (const pin of pins) {
      if (!pin.mesh || !pin.dirty) continue;
      const active = !reduced.matches && (pin.hover || pin.button.matches(":focus-visible"));
      const targetX = active ? pin.y*.55 : .18;
      const targetY = active ? -pin.x*.66 : pin.direction*.31;
      pin.pitch += (targetX-pin.pitch)*ease;
      pin.yaw += (targetY-pin.yaw)*ease;
      const t = pin.start && !reduced.matches ? Math.min(1,Math.max(0,(now-pin.start)/880)) : 1;
      const spin = t < 1 ? T.MathUtils.smoothstep(t,0,1)*2*Math.PI : 0;
      pin.dirty = t < 1 || Math.abs(targetX-pin.pitch)+Math.abs(targetY-pin.yaw)>.003;
      pivot.rotation.set(pin.pitch,pin.yaw+spin,pin.direction*.048,"YXZ");
      pivot.add(pin.mesh);
      studio.aim(-pin.yaw*1.35,-pin.pitch*1.5);
      renderer.render(scene,camera);
      pivot.remove(pin.mesh);
      const {ctx} = pin;
      ctx.clearRect(0,0,224,224);
      ctx.drawImage(renderer.domElement,0,0);
      ctx.canvas.classList.add("ready");
      if (pin.dirty) schedule();
    }
  }

  function init() {
    try { renderer = new T.WebGLRenderer({alpha:true,antialias:true}); }
    catch { return; }
    renderer.setSize(224,224,false);
    new GLTFLoader().load("/ressources/models/pins.glb", gltf => {
      model = gltf.scene;
      model.traverse(node => { if (node.material) materials.add(node.material); });
      if (abort.signal.aborted) { dispose(); return; }
      for (const pin of pins) {
        const name = pin.image.src.split("/").pop().split(".")[0];
        const mesh = model.getObjectByName("Pin_"+name);
        if (!mesh || !pin.ctx) continue;
        mesh.rotation.x = Math.PI/2;
        const ready = () => {
          if (!pin.image.naturalWidth || pin.mesh) return;
          const texture = printLogo(pin.image);
          pin.texture = texture;
          mesh.traverse(child => {
            if (!child.isMesh) return;
            if (child.material.name.startsWith("PinEnamel")) {
              child.material = new T.MeshPhongMaterial({map:texture,shininess:60,specular:0x444444});
              materials.add(child.material);
              studio.coat(child.material,.21);
            } else {
              studio.coat(child.material,.63);
            }
          });
          pin.mesh = mesh;
          update(pin);
        };
        if (pin.image.complete) ready();
        else listen(pin.image,"load",ready);
      }
    });
  }
  for (const pin of pins) {
    const {button} = pin;
    listen(button,"pointermove",e => {
      if (e.pointerType === "touch" || reduced.matches) return;
      const rect = button.getBoundingClientRect();
      pin.x = (e.clientX-rect.left)/rect.width*2-1;
      pin.y = (e.clientY-rect.top)/rect.height*2-1;
      pin.hover = true;
      update(pin);
    });
    listen(button,"pointerleave",() => { pin.hover = false; update(pin); });
    listen(button,"focus",() => update(pin));
    listen(button,"blur",() => update(pin));
    listen(button,"click",() => {
      if (reduced.matches || performance.now()-pin.start<880) return;
      pin.start = performance.now();
      update(pin);
    });
  }
  listen(reduced,"change",() => pins.forEach(update));
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !renderer) init();
    if (visible) pins.forEach(update);
    else { cancelAnimationFrame(frame); frame = null; }
  });
  observer.observe(root);

  function dispose() {
    pins.forEach(pin => pin.texture?.dispose());
    model?.traverse(child => child.geometry?.dispose());
    materials.forEach(m => m.dispose());
  }
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    dispose();
    renderer?.dispose();
  };
}
