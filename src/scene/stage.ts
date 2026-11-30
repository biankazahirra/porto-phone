import * as THREE from "three";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  shadow: THREE.Mesh;
  resize: () => void;
};

export function createStage(canvas: HTMLCanvasElement, shadow: THREE.Mesh): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.add(shadow);

  const key = new THREE.DirectionalLight(0xffffff, 0.5);
  key.position.set(2, 4, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 6.77;

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };

  resize();

  return { scene, camera, renderer, shadow, resize };
}
