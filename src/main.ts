import * as THREE from "three";
import { buildLayers } from "./scene/layers";
import { createStage } from "./scene/stage";
import { clamp01, teardownPose } from "./scene/teardown";
import "./styles/global.css";

const canvas = document.querySelector<HTMLCanvasElement>("#gl")!;
const nogl = document.querySelector<HTMLElement>("#nogl")!;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

if (!hasWebGL()) {
  nogl.hidden = false;
} else {
  const stage = createStage(canvas);
  const group = new THREE.Group();
  const layers = buildLayers();
  for (const layer of layers) group.add(layer.group);
  stage.scene.add(group);

  const maxScroll = () =>
    Math.max(1, document.documentElement.scrollHeight - innerHeight);

  let target = 0;
  let current = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mx = 0;
  let my = 0;

  const mobile = () => innerWidth / innerHeight < 0.9;

  function apply(p: number, time: number) {
    const span = mobile() ? 0.5 : 1;
    const pose = teardownPose(p, mx, my, time, mobile());

    group.rotation.set(...pose.rotation);
    group.position.set(...pose.position);
    group.scale.setScalar(pose.scale);

    for (const layer of layers) {
      layer.group.position.z =
        layer.stackedZ + (layer.explodedZ * span - layer.stackedZ) * pose.explode;
    }

    stage.renderer.render(stage.scene, stage.camera);
  }

  addEventListener("resize", stage.resize);

  if (reducedMotion) {
    apply(0.3, 0);
  } else {
    addEventListener("scroll", () => {
      target = clamp01(scrollY / maxScroll());
    });
    addEventListener("pointermove", (event) => {
      pointerX = (event.clientX / innerWidth) * 2 - 1;
      pointerY = (event.clientY / innerHeight) * 2 - 1;
    });

    function frame(time: number) {
      current += (target - current) * 0.1;
      mx += (pointerX - mx) * 0.08;
      my += (pointerY - my) * 0.08;
      apply(current, time / 1000);
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }
}
