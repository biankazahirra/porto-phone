import * as THREE from "three";

export function createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const room = new THREE.Scene();
  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x303038, side: THREE.BackSide }),
    ),
  );

  const panels: [number, number, number, number, number, number][] = [
    [0, 8, 2, 10, 3, 1.2],
    [-8, 2, 4, 3, 8, 6],
    [8, 1, -3, 3, 6, 5],
    [0, -3, 8, 12, 1, 4],
    [0, 2, -9, 10, 6, 2],
  ];

  for (const [x, y, z, w, h, intensity] of panels) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    );
    mesh.material.color.setScalar(intensity);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();
  return texture;
}
