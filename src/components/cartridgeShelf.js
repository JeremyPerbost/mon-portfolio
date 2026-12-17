import { studioLight } from "./studioLight";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { covers } from "./cartridgeArt";

// Share one WebGL context and one model. Each button retains its last frame.
export function mountShelf(row) {
  const size = 320;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal:events.signal});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1.91,1.91,1.91,-1.91,.1,30);
  camera.position.set(0,-.06,9);
  const key = new T.DirectionalLight(0xfff0d9, 2.8);
  key.position.set(-3,5,4);
  const rim = new T.DirectionalLight(0xc3bbff, 4);
  rim.position.set(3,3,-2);
  scene.add(key, rim, new T.HemisphereLight(0xfaf8ff,0xa18ecb,1.9));

  const studio = studioLight(key,rim);
  let renderer, model, cart, decal, accent, frame, last;
  let visible = false;
  const slots = Array.from(row.children, (button, index) => ({
    button, index, ctx:button.querySelector("canvas").getContext("2d"),
    x:0, y:0, pitch:.28, yaw:-.41, dirty:true,
  }));
  function tick(now) {
    frame = null;
    const ease = motion.matches ? 1 : 1 - Math.exp(-Math.min(50,now-last)/88);
    last = now;
    for (const slot of slots) {
      if (!slot.dirty || !slot.texture || !slot.ctx) continue;
      const active = slot.button.getAttribute("aria-pressed") === "true";
      const focus = slot.button.matches(":focus-visible");
      const hover = slot.hover && !motion.matches;
      const pitch = hover ? .06 + slot.y*.34 : active || focus ? .12 : .28;
      const yaw = hover ? .12 - slot.x*.48 : active || focus ? -.1 : -.41;
      slot.pitch += (pitch-slot.pitch)*ease;
      slot.yaw += (yaw-slot.yaw)*ease;
      slot.dirty = Math.abs(slot.pitch-pitch)+Math.abs(slot.yaw-yaw) > .003;
      cart.rotation.set(slot.pitch,slot.yaw,0,"YXZ");
      decal.material.map = slot.texture;
      accent.color.set(covers[slot.index].accent);
      studio.aim((.12-slot.yaw)*1.6,(.06-slot.pitch)*2);
      renderer.render(scene,camera);
      const {ctx} = slot;
      ctx.clearRect(0,0,size,size);
      ctx.drawImage(renderer.domElement,0,0);
      ctx.canvas.classList.add("ready");
      if (slot.dirty) schedule();
    }
  }
  function schedule() {
    if (!visible || !cart || frame != null) return;
    if (last == null) last = performance.now()-16;
    frame = requestAnimationFrame(tick);
  }
  function refresh(slot) {
    slot.dirty = true;
    schedule();
  }
  function refreshAll() { slots.forEach(refresh); }

  function load() {
    try {
      renderer = new T.WebGLRenderer({alpha:true,antialias:true});
    } catch { return; }
    renderer.setSize(size,size,false);
    new GLTFLoader().load("/ressources/models/cartridge.glb", gltf => {
      model = gltf.scene;
      if (events.signal.aborted) { disposeModel(); return; }
      cart = model.getObjectByName("Cartridge");
      if (!cart) return;
      cart.traverse(node => {
        if (node.material?.name === "Accent") accent = node.material;
      });
      if (!accent) return;
      decal = new T.Mesh(new T.PlaneGeometry(2.62,1.77),new T.MeshBasicMaterial());
      decal.position.set(0,.104,.324);
      cart.add(decal);
      cart.traverse(node => {
        if (node.isMesh) studio.coat(node.material,node===decal ? .17 : .09);
      });
      scene.add(cart);
      // Load SVGs at their intrinsic dimensions, independent of the fallback's CSS size.
      const loader = new T.TextureLoader();
      const anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
      for (const slot of slots) {
        loader.load(covers[slot.index].url, texture => {
          if (events.signal.aborted) { texture.dispose(); return; }
          texture.colorSpace = T.SRGBColorSpace;
          texture.anisotropy = anisotropy;
          slot.texture = texture;
          refresh(slot);
        });
      }
    });
  }

  for (const slot of slots) {
    const {button} = slot;
    const aim = event => {
      if (event.pointerType === "touch") return;
      const rect = button.getBoundingClientRect();
      slot.x = (event.clientX - rect.left)/rect.width*2-1;
      slot.y = (event.clientY - rect.top)/rect.height*2-1;
      slot.hover = true;
      refresh(slot);
    };
    listen(button,"pointerenter",aim);
    listen(button,"pointermove",aim);
    listen(button,"pointerleave",() => { slot.hover = false; refresh(slot); });
    listen(button,"focus",() => refresh(slot));
    listen(button,"blur",() => refresh(slot));
  }
  const changes = new MutationObserver(records => {
    for (const record of records) {
      const slot = slots.find(item => item.button === record.target);
      if (slot) refresh(slot);
    }
  });
  changes.observe(row,{subtree:true,attributes:true,attributeFilter:["aria-pressed"]});
  listen(motion,"change",refreshAll);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !renderer) load();
    if (visible) refreshAll();
    else { cancelAnimationFrame(frame); frame = null; }
  });
  observer.observe(row);

  function disposeModel() {
    const materials = new Set();
    function dispose(node) {
      if (!node.isMesh) return;
      node.geometry.dispose();
      materials.add(node.material);
    }
    model?.traverse(dispose);
    scene.traverse(dispose);
    materials.forEach(m => m.dispose());
  }
  return () => {
    events.abort();
    observer.disconnect();
    changes.disconnect();
    cancelAnimationFrame(frame);
    slots.forEach(slot => slot.texture?.dispose());
    disposeModel();
    renderer?.dispose();
  };
}
