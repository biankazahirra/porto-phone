import * as THREE from "three";
import { CLOSING_COPY } from "../content/cv";

export type Layer = {
  id: string;
  group: THREE.Group;
  stackedZ: number;
  explodedZ: number;
  accent: string;
  labelX: number;
  labelY: number;
  app: number;
  setClosingScreen?: (enabled: boolean, reflection: number) => void;
};

const PLATE = 0x10151f;

function roundedShape(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function plate(shape: THREE.Shape, depth: number, accent: string, emissive = 0.15) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -depth / 2);

  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: PLATE,
        metalness: 0.4,
        roughness: 0.45,
        emissive: new THREE.Color(accent),
        emissiveIntensity: emissive,
        transparent: true,
      }),
    ),
  );
  group.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry, 30),
      new THREE.LineBasicMaterial({ color: accent, transparent: true }),
    ),
  );
  return group;
}

function addBox(
  group: THREE.Group,
  size: [number, number, number],
  accent: string,
  x: number,
  y: number,
  z: number,
  emissive = 0.6,
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({
      color: PLATE,
      metalness: 0.5,
      roughness: 0.4,
      emissive: new THREE.Color(accent),
      emissiveIntensity: emissive,
      transparent: true,
    }),
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function displayTexture(screenStatus: string, screenThanks: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 260;
  canvas.height = 560;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1 / 1.3, 1 / 2.8);
  texture.offset.set(0.5, 0.5);
  const draw = (closing = false, reflection = -1) => {
    const gradient = ctx.createLinearGradient(0, 0, 260, 560);
    gradient.addColorStop(0, closing ? "#07342f" : "#0e2a3a");
    gradient.addColorStop(1, closing ? "#123d60" : "#2a1458");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 260, 560);
    if (closing) {
      if (reflection >= 0 && reflection < 1) {
        const x = -200 + reflection * 590;
        const sheen = ctx.createLinearGradient(x, 0, x + 68, 22);
        sheen.addColorStop(0, "transparent");
        sheen.addColorStop(0.55, "rgba(210, 255, 249, 0.18)");
        sheen.addColorStop(1, "transparent");
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.fillStyle = "#5eead4";
      ctx.font = "700 15px monospace";
      const statusWords = screenStatus.split(" ");
      let statusLine = "";
      let statusY = 66;
      for (const word of statusWords) {
        const next = statusLine ? `${statusLine} ${word}` : word;
        if (ctx.measureText(next).width > 224 && statusLine) {
          ctx.fillText(statusLine, 18, statusY);
          statusLine = word;
          statusY += 22;
        } else statusLine = next;
      }
      ctx.fillText(statusLine, 18, statusY);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 34px sans-serif";
      ctx.fillText(screenThanks, 18, 170);
    } else {
      ctx.fillStyle = "#a78bfa";
      ctx.font = "700 18px monospace";
      ctx.fillText("> render(projects)", 22, 70);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 40px sans-serif";
      ctx.fillText("Your", 22, 130);
      ctx.fillText("Work", 22, 175);
      ctx.fillStyle = "rgba(255,255,255,.15)";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(52 + (i % 3) * 78, 330 + Math.floor(i / 3) * 90, 28, 0, 7);
        ctx.fill();
      }
    }
    texture.needsUpdate = true;
  };
  draw();
  return { texture, setClosingScreen: draw };
}

export function buildLayers(): Layer[] {
  const layers: Layer[] = [];
  const add = (
    id: string,
    group: THREE.Group,
    stackedZ: number,
    explodedZ: number,
    accent: string,
    labelX: number,
    labelY: number,
    app: number,
    setClosingScreen?: (enabled: boolean, reflection: number) => void,
  ) => {
    group.position.z = stackedZ;
    layers.push({ id, group, stackedZ, explodedZ, accent, labelX, labelY, app, setClosingScreen });
  };

  add("back", plate(roundedShape(1.4, 2.9, 0.24), 0.03, "#64748b", 0.08), -0.07, -2.9, "#64748b", -0.7, 1.3, -1);

  const cameraModule = plate(roundedShape(0.66, 0.66, 0.14), 0.04, "#94a3b8", 0.1);
  cameraModule.position.set(0.38, 1.05, 0);
  for (const [x, y] of [
    [-0.16, 0.14],
    [0.16, 0.14],
    [0, -0.17],
  ]) {
    addBox(cameraModule, [0.22, 0.22, 0.06], "#94a3b8", x, y, -0.04, 0.3);
  }
  add("camera", cameraModule, -0.12, -2.3, "#94a3b8", 0.05, 1.05, -1);

  add("battery", plate(roundedShape(1.1, 1.7, 0.1), 0.12, "#fbbf24", 0.3), -0.03, -1.7, "#fbbf24", -0.55, 0.8, 2);

  const storage = plate(roundedShape(1.0, 0.9, 0.08), 0.05, "#a3e635", 0.25);
  for (const [x, y] of [
    [-0.25, 0.15],
    [0.25, 0.15],
    [-0.25, -0.2],
    [0.25, -0.2],
  ]) {
    addBox(storage, [0.4, 0.3, 0.04], "#a3e635", x, y, 0.045, 0.5);
  }
  add("storage", storage, -0.01, -1.1, "#a3e635", -0.5, 0.4, 3);

  const soc = plate(roundedShape(1.25, 2.6, 0.15), 0.03, "#60a5fa", 0.12);
  addBox(soc, [0.5, 0.5, 0.07], "#60a5fa", 0, 0.55, 0.05, 0.9);
  for (const [x, y] of [
    [-0.35, -0.3],
    [0.3, -0.5],
    [-0.3, -0.9],
    [0.35, 0.05],
  ]) {
    addBox(soc, [0.28, 0.2, 0.05], "#60a5fa", x, y, 0.04, 0.35);
  }
  add("soc", soc, 0, -0.45, "#60a5fa", -0.62, 0, 1);

  const antennaShape = roundedShape(1.36, 2.86, 0.22);
  antennaShape.holes.push(roundedShape(1.28, 2.78, 0.19));
  add("antenna", plate(antennaShape, 0.03, "#fb7185", 0.7), 0.02, 0.15, "#fb7185", -0.68, -0.45, 5);

  const displayPlate = plate(roundedShape(1.3, 2.8, 0.2), 0.03, "#a78bfa", 0.1);
  const screen = displayPlate.children[0] as THREE.Mesh;
  const displayArt = displayTexture(CLOSING_COPY.screenStatus, CLOSING_COPY.screenThanks);
  screen.material = new THREE.MeshBasicMaterial({
    map: displayArt.texture,
    transparent: true,
  });
  add("display", displayPlate, 0.055, 0.7, "#a78bfa", -0.65, -0.7, 4, displayArt.setClosingScreen);

  const sim = plate(roundedShape(0.5, 0.7, 0.06), 0.03, "#5eead4", 0.5);
  sim.position.set(-0.38, -0.95, 0);
  addBox(sim, [0.3, 0.3, 0.02], "#fde68a", 0, -0.05, 0.025, 0.7);
  add("sim", sim, 0.065, 1.25, "#5eead4", -0.63, -0.95, 0);

  add("glass", plate(roundedShape(1.4, 2.9, 0.24), 0.02, "#94a3b8", 0.05), 0.08, 2.0, "#94a3b8", -0.7, -1.25, -1);

  return layers;
}
