import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const GLASS = new Set(["backglass", "screen", "lensglass"]);

export async function loadPhone(loader: GLTFLoader): Promise<THREE.Group> {
  const gltf = await loader.loadAsync("/models/phone.glb");

  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    material.envMapIntensity = 1.2;

    if (!GLASS.has(material.name)) return;

    object.material = new THREE.MeshPhysicalMaterial({
      color: material.color,
      roughness: material.roughness,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: material.name === "backglass" ? 0.25 : 0.03,
      envMapIntensity: 1.4,
    });
  });

  return gltf.scene;
}
