import * as THREE from "three";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  resize: () => void;
};

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(3, 4, 6);
  scene.add(key);

  const glow = new THREE.PointLight(0x5eead4, 1.2, 14);
  glow.position.set(-3, 2, 3);
  scene.add(glow);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 8.5;

  // Measure the canvas element, not the window, so mobile address-bar resizes are ignored.
  const resize = () => {
    const width = Math.max(1, Math.round(canvas.clientWidth));
    const height = Math.max(1, Math.round(canvas.clientHeight));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height < 500 ? 7.2 : 8.5;
    camera.updateProjectionMatrix();
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  return { scene, camera, renderer, resize };
}
