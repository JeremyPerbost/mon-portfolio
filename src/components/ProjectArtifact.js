import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODEL_URL = "/ressources/models/signal-core.glb?v=1";

export default function ProjectArtifact({ label = "RÉSEAU / SYSTÈME DISTRIBUÉ", caption = "NODES · EDGES · CONSENSUS", description = "Noyau de réseau 3D animé" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    const anchor = new THREE.Group();
    const clock = new THREE.Clock();
    let renderer;
    let model;
    let frame = 0;
    let visible = false;
    let disposed = false;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (error) {
      canvas.dataset.unavailable = "true";
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    camera.position.set(0, 0, 4.8);
    scene.add(anchor);
    scene.add(new THREE.HemisphereLight(0xc9f2ee, 0x152026, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(3, 5, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x5bcfc3, 12, 9);
    rim.position.set(-2, 1, 3);
    scene.add(rim);

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = 2.7 / Math.max(size.x, size.y, size.z);
        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);
        anchor.add(model);
        canvas.classList.add("project-artifact__canvas--ready");
      },
      undefined,
      () => canvas.classList.add("project-artifact__canvas--error")
    );

    const render = () => {
      if (visible) {
        const elapsed = clock.getElapsedTime();
        anchor.rotation.y = reducedMotion.matches ? 0.38 : elapsed * 0.28;
        anchor.rotation.x = reducedMotion.matches ? 0.22 : 0.22 + Math.sin(elapsed * 0.43) * 0.12;
        renderer.render(scene, camera);
      }
      frame = window.requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.05 });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    resize();
    render();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      model?.traverse((child) => {
        if (!child.isMesh) return;
        child.geometry?.dispose();
        if (Array.isArray(child.material)) child.material.forEach((material) => material.dispose());
        else child.material?.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div className="project-artifact" role="img" aria-label={description}>
      <span className="project-artifact__label">{label}</span>
      <canvas className="project-artifact__canvas" ref={canvasRef} aria-hidden="true" />
      <span className="project-artifact__caption">{caption}</span>
    </div>
  );
}
