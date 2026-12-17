import * as T from "three";

// A tile samples its own patch of the lit 3D logo. Independent vertices let
// neighbouring patches separate, then meet exactly at their original UVs.
export function logoPixels(renderer) {
  const columns = 96, rows = 54;
  const target = new T.WebGLRenderTarget(1,1,{ samples: 2 });
  const scene = new T.Scene();
  const geometry = new T.PlaneGeometry(2,2,columns,rows).toNonIndexed();
  const material = new T.ShaderMaterial({
    uniforms: {
      artwork:{value:target.texture},
      progress:{value:0},
      direction:{value:1},
      grid:{value:new T.Vector2(columns,rows)},
    },
    depthTest:false,
    depthWrite:false,
    vertexShader:`
      uniform vec2 grid;
      uniform float progress, direction;
      varying vec2 coord;
      varying float loosen;
      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      void main() {
        coord = uv;
        float id = floor(float(gl_VertexID)/6.);
        vec2 cell = vec2(mod(id,grid.x),grid.y-1.-floor(id/grid.x));
        vec2 center = (cell+.5)/grid;
        float seed = hash(cell);
        float delay = .36*center.x + .26*seed;
        loosen = 1.-smoothstep(delay,delay+.38,progress);
        vec2 drift = vec2((hash(cell+7.)-.5)*.49,
                         (hash(cell+31.)-.5)*.65 + direction*.13);
        vec2 pos = mix(uv,center,loosen*.86) + drift*loosen;
        gl_Position = vec4(pos*2.-1.,0.,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D artwork;
      varying vec2 coord;
      varying float loosen;
      void main() {
        vec4 ink = texture2D(artwork,coord);
        if (ink.a < .01) discard;
        vec3 color = mix(ink.rgb/ink.a,vec3(.23,.59,1.),loosen*.7);
        color += vec3(.16,.29,.45)*sin(loosen*3.14159);
        gl_FragColor = vec4(color,ink.a*(1.-smoothstep(.42,1.,loosen)));
        #include <colorspace_fragment>
        gl_FragColor.rgb *= gl_FragColor.a;
      }
    `,
  });
  const tiles = new T.Mesh(geometry,material);
  tiles.frustumCulled = false;
  scene.add(tiles);
  return {
    render(logo,camera,progress,direction) {
      if (progress === 1) {
        renderer.render(logo,camera);
        return;
      }
      const {width,height} = renderer.domElement;
      target.setSize(width,height);
      renderer.setRenderTarget(target);
      renderer.render(logo,camera);
      renderer.setRenderTarget(null);
      material.uniforms.progress.value = progress;
      material.uniforms.direction.value = direction;
      renderer.render(scene,camera);
    },
    dispose() {
      target.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
