import { Vector2 } from "three";

// One eased pointer for the backdrop and the large scenes. Local collections
// use their own tilt instead, so hovering a pin never redraws its neighbours.
const listeners = new Set();
const home = {x:-.38, y:.45};
let current = {...home};

export function followLight(fn) {
  listeners.add(fn);
  fn(current.x,current.y);
  return () => listeners.delete(fn);
}

export function startLight() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let target = home, frame, last;
  function tick(now) {
    frame = null;
    const dt = last == null ? 16 : Math.min(50,now-last);
    const ease = reduced.matches ? 1 : 1-Math.exp(-dt/105);
    const dx = target.x-current.x, dy = target.y-current.y;
    const done = reduced.matches || Math.abs(dx)+Math.abs(dy)<.002;
    current = done ? target : {x:current.x+dx*ease,y:current.y+dy*ease};
    listeners.forEach(fn => fn(current.x,current.y));
    last = done ? null : now;
    if (!done) frame = requestAnimationFrame(tick);
  }
  function aim(next) {
    target = next;
    if (frame == null) frame = requestAnimationFrame(tick);
  }
  const reset = () => aim(home);
  function move(e) {
    if (reduced.matches || e.pointerType==="touch") return;
    aim({x:2*e.clientX/window.innerWidth-1,y:1-2*e.clientY/window.innerHeight});
  }
  window.addEventListener("pointermove",move,{passive:true});
  window.addEventListener("blur",reset);
  document.documentElement.addEventListener("pointerleave",reset);
  reduced.addEventListener("change",reset);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove",move);
    window.removeEventListener("blur",reset);
    document.documentElement.removeEventListener("pointerleave",reset);
    reduced.removeEventListener("change",reset);
    current = home;
  };
}

export function studioLight(key,rim) {
  const position = new Vector2(home.x,home.y);
  const treated = new WeakSet();
  function aim(x,y) {
    position.set(x,y);
    key.position.set(-1.6+5.4*x,4.2+3.1*y,5);
    rim.position.set(2.6-4*x,2.4-2*y,-3);
  }
  // Reflect a pair of studio light strips in view space, using the surface
  // normal and projected location, including on the unlit artwork materials.
  function coat(material,strength) {
    if (treated.has(material)) return;
    treated.add(material);
    material.customProgramCacheKey = () => "studio-reflection-v1";
    material.onBeforeCompile = shader => {
      shader.uniforms.lamp = {value:position};
      shader.uniforms.finish = {value:strength};
      const varying = "varying vec3 studioNormal; varying vec2 studioPoint;\n";
      shader.vertexShader = varying + shader.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        studioNormal = normalMatrix * normal;
        studioPoint = gl_Position.xy / gl_Position.w;
      `);
      shader.fragmentShader = varying + "uniform vec2 lamp; uniform float finish;\n" +
        shader.fragmentShader.replace("#include <opaque_fragment>",`
          vec3 nView = normalize(studioNormal);
          vec3 reflected = reflect(vec3(0.,0.,-1.),nView);
          vec2 offset = studioPoint - lamp*1.12 + reflected.xy*.49;
          float d = offset.x - offset.y*.36;
          float strip = 1.-smoothstep(.025,.19,abs(d));
          float edgeStrip = 1.-smoothstep(.006,.036,abs(d+.24));
          float falloff = exp(-1.55*dot(offset,offset));
          float grazing = pow(1.-abs(nView.z),3.);
          vec3 tint = mix(vec3(.48,.73,1.),vec3(1.,.86,.63),clamp(.5+.5*lamp.x,0.,1.));
          outgoingLight += finish*tint*((strip+.38*edgeStrip)*falloff + .48*grazing);
          #include <opaque_fragment>
        `);
    };
    material.needsUpdate = true;
  }
  return {aim,coat};
}
