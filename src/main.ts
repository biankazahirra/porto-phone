import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createContactShadow } from "./scene/contact-shadow";
import { createEnvironment } from "./scene/environment";
import { loadPhone } from "./scene/phone";
import { createStage } from "./scene/stage";
import { clamp01, easeInOutQuad, wakePose } from "./scene/wake";
import "./styles/global.css";

const canvas = document.querySelector<HTMLCanvasElement>("#gl")!;
const loading = document.querySelector<HTMLElement>("#loading")!;
const fallback = document.querySelector<HTMLElement>("#fallback")!;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function showFallback() {
  loading.hidden = true;
  fallback.hidden = false;
  canvas.hidden = true;
}

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

async function start() {
  const shadow = createContactShadow();
  const stage = createStage(canvas, shadow);
  stage.scene.environment = createEnvironment(stage.renderer);
  const phone = await loadPhone(new GLTFLoader());
  stage.scene.add(phone);
  loading.hidden = true;

  let target = 0;
  let current = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mx = 0;
  let my = 0;

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

  addEventListener("scroll", () => {
    target = clamp01(scrollY / maxScroll());
  });
  addEventListener("pointermove", (event) => {
    pointerX = (event.clientX / innerWidth) * 2 - 1;
    pointerY = (event.clientY / innerHeight) * 2 - 1;
  });
  addEventListener("resize", stage.resize);

  const shadowMaterial = shadow.material as THREE.MeshBasicMaterial;

  function frame(time: number) {
    current += (target - current) * 0.1;
    mx += (pointerX - mx) * 0.08;
    my += (pointerY - my) * 0.08;

    const pose = wakePose(current, mx, my, time / 1000);
    phone.rotation.set(...pose.rotation);
    phone.position.set(...pose.position);

    const ease = easeInOutQuad(clamp01(current / 0.12));
    shadowMaterial.opacity = 1 - ease;
    shadow.scale.setScalar(1 + ease * 0.4);

    stage.camera.position.x = mx * 0.15;
    stage.camera.lookAt(0, 0, 0);
    stage.renderer.render(stage.scene, stage.camera);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (reducedMotion || !hasWebGL()) {
  showFallback();
} else {
  start().catch((error) => {
    console.error(error);
    showFallback();
  });
}
