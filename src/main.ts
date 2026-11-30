import * as THREE from "three";
import { CHAPTERS } from "./content/cv";
import { specLine } from "./content/labels";
import { buildLayers, type Layer } from "./scene/layers";
import { createStage } from "./scene/stage";
import { clamp01, ease, teardownPose } from "./scene/teardown";
import "./styles/global.css";

const stageEl = document.querySelector<HTMLElement>("#stage")!;
const canvas = document.querySelector<HTMLCanvasElement>("#gl")!;
const loading = document.querySelector<HTMLElement>("#loading")!;
const nogl = document.querySelector<HTMLElement>("#nogl")!;
const pb = document.querySelector<HTMLElement>("#pb")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const capSmall = document.querySelector<HTMLElement>("#cap small")!;
const capTitle = document.querySelector<HTMLElement>("#cap b")!;
const capSub = document.querySelector<HTMLElement>("#cap span")!;
const rd = document.querySelector<HTMLElement>("#rd")!;
const cv = document.querySelector<HTMLElement>("#cv")!;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

const DECOR: Record<string, { tag: string; sub: string }> = {
  back: { tag: "BACK COVER", sub: "decor" },
  camera: { tag: "CAMERA", sub: "decor - no CV match" },
  glass: { tag: "FRONT GLASS", sub: "decor" },
};

function labelFor(layer: Layer) {
  if (layer.app < 0) return DECOR[layer.id] ?? { tag: layer.id.toUpperCase(), sub: "decor" };
  const chapter = CHAPTERS[layer.app];
  const line = specLine(chapter.id);
  return { tag: line.title, sub: line.detail };
}

// Semantic CV for accessibility and SEO
cv.innerHTML = CHAPTERS.map((ch) => {
  const items = ch.items
    .map((item) => {
      switch (item.kind) {
        case "profile":
          return `<p><strong>${item.name}</strong> — ${item.role}</p>`;
        case "text":
          return `<p>${item.text}</p>`;
        case "chips":
          return `<p>${item.chips.join(" · ")}</p>`;
        case "project":
          return `<article><h3>${item.title}</h3><p>${item.description}</p><p>${item.stack.join(", ")}</p></article>`;
        case "timeline":
          return `<article><p><small>${item.period}</small></p><h3>${item.title}</h3><p>${item.description}</p></article>`;
        case "skill":
          return `<p>${item.name}: ${item.level}</p>`;
        case "action":
          return `<p><a href="${item.href}">${item.label}</a></p>`;
        case "call":
          return `<p>${item.title}: ${item.from}</p>`;
      }
    })
    .join("");
  return `<section><h2>${ch.title}</h2><p>${ch.caption}</p>${items}</section>`;
}).join("");

if (!hasWebGL()) {
  loading.hidden = true;
  nogl.hidden = false;
} else {
  const stage = createStage(canvas);
  const group = new THREE.Group();
  const baseLayers = buildLayers();

  const V = new THREE.Vector3();
  const layers = baseLayers.map((layer) => {
    const { tag, sub } = labelFor(layer);
    const el = document.createElement("div");
    el.className = "lb";
    el.style.setProperty("--c", layer.accent);
    el.innerHTML = `${tag}<small>${sub}</small>`;
    stageEl.appendChild(el);

    const ms: { m: THREE.Material; b: number }[] = [];
    layer.group.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        const material = object.material as THREE.Material;
        if (material) ms.push({ m: material, b: object instanceof THREE.LineSegments ? 0.85 : 1 });
      }
    });

    return { ...layer, el, ms };
  });

  for (const layer of layers) group.add(layer.group);
  stage.scene.add(group);

  const first = layers[0];
  const last = layers[layers.length - 1];

  type Panel = { el: HTMLElement; body: HTMLElement; app: number };
  const panels: Panel[] = [];

  function itemHtml(item: (typeof CHAPTERS)[number]["items"][number]): string {
    switch (item.kind) {
      case "profile":
        return `<div style="display:flex;gap:.8em;align-items:center"><div class="av">${item.avatar}</div><div><b>${item.name}</b><p class="mut">${item.role}</p></div></div>`;
      case "text":
        return `<p>${item.text}</p>`;
      case "chips":
        return `<div class="chips">${item.chips.map((c) => `<span>${c}</span>`).join("")}</div>`;
      case "project":
        return `<div class="card"><b>${item.title}</b><p>${item.description}</p><p class="mut">${item.stack.join(" · ")}</p></div>`;
      case "timeline":
        return `<div class="tl"><small>${item.period}</small><b>${item.title}</b><p>${item.description}</p></div>`;
      case "skill":
        return `<div class="tg"><b>${item.name}</b><div class="sw"></div><small>${item.level}</small></div>`;
      case "action":
        return `<a class="tg" href="${item.href}"><b>${item.label}</b></a>`;
      case "call":
        return `<div class="card"><b>${item.title}</b><p class="mut">${item.from}</p></div>`;
    }
  }

  CHAPTERS.forEach((ch, i) => {
    const rp = document.createElement("div");
    rp.className = "rp";
    rp.style.setProperty("--c", ch.accent);
    const line = specLine(ch.id);
    rp.innerHTML = `<div class="rh"><i></i><div><small>${line.title}</small>${ch.title}</div></div><div class="rw"><div class="rb"></div></div>`;
    const body = rp.querySelector(".rb") as HTMLElement;
    for (const item of ch.items) {
      const div = document.createElement("div");
      div.className = "it";
      div.innerHTML = itemHtml(item);
      body.appendChild(div);
    }
    rd.appendChild(rp);
    panels.push({ el: rp, body, app: i });
  });

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

  let target = 0;
  let current = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mx = 0;
  let my = 0;
  let lastCap = "";

  const mobile = () => innerWidth / innerHeight < 0.9;

  function cap(a: string, b: string, c: string) {
    if (a + b === lastCap) return;
    lastCap = a + b;
    capSmall.textContent = a;
    capTitle.textContent = b;
    capSub.textContent = c;
  }

  function apply(p: number, time: number) {
    const mob = mobile();
    const x = ease(clamp01((p - 0.1) / 0.16));
    const SF = mob ? 0.5 : 1;

    const pose = teardownPose(p, mx, my, time, mob);
    group.rotation.set(...pose.rotation);
    group.position.set(...pose.position);
    group.scale.setScalar(pose.scale);

    let ai = -1;
    let k = 0;
    let t2 = 0;
    const S0 = 0.26;
    const SG = 0.12;
    if (p >= S0) {
      ai = Math.min(5, Math.floor((p - S0) / SG));
      t2 = (p - S0 - ai * SG) / SG;
      k = ease(clamp01(t2 / 0.15)) * (1 - (ai < 5 ? ease(clamp01((t2 - 0.88) / 0.12)) : 0));
    }

    const dim = ease(clamp01((p - 0.26) / 0.03)) * 0.8;

    for (const layer of layers) {
      const f = layer.app === ai ? k : 0;
      const base =
        layer === last ? 1 - 0.88 * x : layer === first ? 1 - 0.4 * x : 0.92;
      const o = base * (1 - dim * (1 - f) * (layer.app < 0 ? 1.1 : 1));

      layer.group.position.z = layer.stackedZ + (layer.explodedZ * SF - layer.stackedZ) * x + f * 0.45;
      layer.group.scale.setScalar(1 + 0.04 * f);

      for (const s of layer.ms) {
        s.m.opacity = clamp01(s.b * o);
        if (s.m instanceof THREE.MeshStandardMaterial && s.b === 1) {
          const material = s.m;
          material.userData.e = material.userData.e ?? material.emissiveIntensity;
          material.emissiveIntensity = material.userData.e + 0.7 * f;
        }
      }

      V.set(layer.labelX - layer.group.position.x, layer.labelY - layer.group.position.y, 0)
        .applyMatrix4(layer.group.matrixWorld)
        .project(stage.camera);
      layer.el.style.transform = `translate(${(V.x * 0.5 + 0.5) * innerWidth}px, ${(-V.y * 0.5 + 0.5) * innerHeight}px) translate(-100%, -50%)`;
      const labelOpacity = mob
        ? f
        : (layer.app < 0 ? 0.5 : 1) * x * (1 - dim * 0.7 * (1 - f));
      layer.el.style.opacity = String(clamp01(labelOpacity));
    }

    group.updateMatrixWorld(true);

    pb.style.width = `${p * 100}%`;
    hint.style.opacity = p < 0.02 ? "1" : "0";

    rd.style.opacity = String(k);
    rd.classList.toggle("on", k > 0.8);
    for (const panel of panels) {
      panel.el.style.visibility = panel.app === ai ? "visible" : "hidden";
    }
    const activePanel = panels.find((panel) => panel.app === ai);
    if (activePanel && k > 0) {
      const its = activePanel.body.querySelectorAll<HTMLElement>(".it");
      const c = Math.ceil(clamp01((t2 - 0.1) / 0.4) * its.length);
      its.forEach((q, n) => q.classList.toggle("on", n < c));
      const rw = activePanel.el.querySelector<HTMLElement>(".rw")!;
      activePanel.body.style.transform = `translateY(${-Math.max(0, activePanel.body.scrollHeight - rw.clientHeight + 16) * clamp01((t2 - 0.5) / 0.35)}px)`;
    }

    if (p < 0.1) cap("INTRO", "Hello.", "Scroll to open me up.");
    else if (p < S0) cap("TEARDOWN", "Let's look inside.", "Every component is a chapter of my CV.");
    else {
      const chapter = CHAPTERS[ai];
      const line = specLine(chapter.id);
      cap(`${String(ai + 1).padStart(2, "0")} / ${line.title}`, chapter.title, chapter.caption);
    }

    stage.renderer.render(stage.scene, stage.camera);
  }

  addEventListener("resize", stage.resize);

  if (reducedMotion) {
    apply(0.3, 0);
    loading.hidden = true;
  } else {
    addEventListener("scroll", () => {
      target = clamp01(scrollY / maxScroll());
    });
    addEventListener("pointermove", (event) => {
      pointerX = (event.clientX / innerWidth) * 2 - 1;
      pointerY = (event.clientY / innerHeight) * 2 - 1;
    });

    addEventListener("keydown", (event) => {
      const S0 = 0.26;
      const SG = 0.12;
      const max = maxScroll();
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        const next = Math.min(5, Math.floor((current - S0) / SG) + 1);
        const targetP = next < 0 ? 0 : S0 + next * SG;
        scrollTo({ top: targetP * max, behavior: "smooth" });
        event.preventDefault();
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        const prev = Math.max(0, Math.floor((current - S0) / SG) - 1);
        const targetP = current < S0 ? 0 : S0 + prev * SG;
        scrollTo({ top: targetP * max, behavior: "smooth" });
        event.preventDefault();
      }
    });

    function frame(time: number) {
      current += (target - current) * 0.1;
      mx += (pointerX - mx) * 0.08;
      my += (pointerY - my) * 0.08;
      apply(current, time / 1000);
      requestAnimationFrame(frame);
    }

    loading.hidden = true;
    requestAnimationFrame(frame);
  }
}
