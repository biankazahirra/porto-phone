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
const loadBar = document.querySelector<HTMLElement>("#loadbar")!;
const loadPct = document.querySelector<HTMLElement>("#loadpct")!;
const nogl = document.querySelector<HTMLElement>("#nogl")!;
const pb = document.querySelector<HTMLElement>("#pb")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const skipBtn = document.querySelector<HTMLButtonElement>("#skip")!;
const capSmall = document.querySelector<HTMLElement>("#cap small")!;
const capTitle = document.querySelector<HTMLElement>("#cap b")!;
const capSub = document.querySelector<HTMLElement>("#cap span")!;
const introEl = document.querySelector<HTMLElement>("#intro")!;
const chapterList = document.querySelector<HTMLElement>("#chapters")!;
const cv = document.querySelector<HTMLElement>("#cv")!;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktopQuery = matchMedia("(min-width: 900px)");

let loadValue = 0;
let loaded = false;

function setProgress(value: number) {
  loadValue = Math.max(loadValue, value);
  loadBar.style.width = `${loadValue}%`;
  loadPct.textContent = `${Math.round(loadValue)}%`;
}

function finishLoading() {
  if (loaded) return;
  loaded = true;
  setProgress(100);
  loading.classList.add("done");
  window.setTimeout(() => {
    loading.hidden = true;
  }, 280);
}

setProgress(6);
window.setTimeout(finishLoading, 2000);
document.fonts.ready.then(() => setProgress(92));

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}
const webglAvailable = hasWebGL();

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

// Semantic CV for accessibility and SEO.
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
        case "skillGroup":
          return `<p><strong>${item.category}</strong>: ${item.skills.join(" · ")}</p>`;
        case "project":
          return `<article><h3>${item.title}</h3><p>${item.description}</p><p>${item.stack.join(", ")}</p></article>`;
        case "timeline":
          return `<article><p><small>${item.period}</small></p><h3>${item.title}</h3><p>${item.description}</p></article>`;
        case "action":
          return `<p><a href="${item.href}">${item.label}</a></p>`;
        case "call":
          return `<p>${item.title}: ${item.from}</p>`;
      }
    })
    .join("");
  return `<section id="cv-${ch.id}"><h2>${ch.title}</h2><p>${ch.caption}</p><p class="cv-why">${ch.why}</p>${items}</section>`;
}).join("");

function itemHtml(item: (typeof CHAPTERS)[number]["items"][number]): string {
  switch (item.kind) {
    case "profile":
      return `<div style="display:flex;gap:.8em;align-items:center"><div class="av">${item.avatar}</div><div><b>${item.name}</b><p class="mut">${item.role}</p></div></div>`;
    case "text":
      return `<p>${item.text}</p>`;
    case "chips":
      return `<div class="chips">${item.chips.map((c) => `<span>${c}</span>`).join("")}</div>`;
    case "skillGroup":
      return `<div class="card"><b>${item.category}</b><div class="chips">${item.skills.map((skill) => `<span>${skill}</span>`).join("")}</div></div>`;
    case "project":
      return `<div class="card"><b>${item.title}</b><p>${item.description}</p><p class="mut">${item.stack.join(" · ")}</p></div>`;
    case "timeline":
      return `<div class="tl"><small>${item.period}</small><b>${item.title}</b><p>${item.description}</p></div>`;
    case "action":
      return `<a class="tg action-link${item.primary ? " primary" : ""}" href="${item.href}"><b>${item.label}</b></a>`;
    case "call":
      return `<div class="card"><b>${item.title}</b><p class="mut">${item.from}</p></div>`;
  }
}

const chapterSections = CHAPTERS.map((ch, index) => {
  const section = document.createElement("section");
  section.className = "chapter";
  section.id = `chapter-${ch.id}`;
  section.dataset.index = String(index);
  section.style.setProperty("--c", ch.accent);

  const line = specLine(ch.id);
  section.innerHTML = `
    <header class="ch-head">
      <p class="ch-code">${String(index + 1).padStart(2, "0")} / ${line.title}</p>
      <h2>${ch.title}</h2>
      <p class="ch-caption">${ch.caption}</p>
      <p class="why">${ch.why}</p>
    </header>
    <div class="ch-body"></div>
  `;

  const body = section.querySelector(".ch-body") as HTMLElement;
  for (const item of ch.items) {
    const div = document.createElement("div");
    div.className = "it";
    div.innerHTML = itemHtml(item);
    body.appendChild(div);
  }

  chapterList.appendChild(section);
  return section;
});

function jumpToChapter(index: number) {
  chapterSections[Math.min(CHAPTERS.length - 1, Math.max(0, index))].scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "start",
    inline: "nearest",
  });
}

const dots = document.createElement("nav");
dots.className = "dots";
dots.setAttribute("aria-label", "Chapters");
const dotButtons = CHAPTERS.map((chapter, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", `Go to ${chapter.title}`);
  button.addEventListener("click", () => jumpToChapter(index));
  dots.appendChild(button);
  return button;
});
stageEl.appendChild(dots);

skipBtn.addEventListener("click", () => {
  if (!webglAvailable || reducedMotion) {
    cv.querySelector("#cv-contact")?.scrollIntoView({ behavior: "auto" });
    return;
  }
  jumpToChapter(CHAPTERS.length - 1);
});

let introHeight = Math.max(1, introEl.offsetHeight);
new ResizeObserver(() => {
  introHeight = Math.max(1, introEl.offsetHeight);
}).observe(introEl);

let maxScroll = 1;
function measurePage() {
  maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
}
new ResizeObserver(measurePage).observe(document.body);
addEventListener("resize", measurePage, { passive: true });
measurePage();

if (!webglAvailable) {
  document.body.classList.add("no-webgl");
  nogl.hidden = false;
  finishLoading();
} else {
  const stage = createStage(canvas);
  setProgress(32);

  const group = new THREE.Group();
  const baseLayers = buildLayers();
  const V = new THREE.Vector3();

  const layers = baseLayers.map((layer) => {
    const { tag, sub } = labelFor(layer);
    const el = document.createElement(layer.app < 0 ? "div" : "button");
    el.className = "lb";
    el.style.setProperty("--c", layer.accent);
    el.innerHTML = `${tag}<small>${sub}</small>`;
    if (layer.app >= 0) {
      const chapter = CHAPTERS[layer.app];
      if (el instanceof HTMLButtonElement) {
        el.type = "button";
        el.setAttribute("aria-label", `Open ${chapter.title}: ${tag}`);
        el.addEventListener("click", () => jumpToChapter(layer.app));
      }
    }
    stageEl.appendChild(el);

    const ms: { m: THREE.Material; b: number }[] = [];
    layer.group.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        const material = object.material as THREE.Material;
        if (material) ms.push({ m: material, b: object instanceof THREE.LineSegments ? 0.85 : 1 });
      }
    });

    return { ...layer, el, ms, focus: 0 };
  });

  for (const layer of layers) group.add(layer.group);
  stage.scene.add(group);
  setProgress(70);

  const first = layers[0];
  const last = layers[layers.length - 1];

  let active = -2;
  let transition: { start: number; from: number[] } | null = null;
  let lastCap = "";

  function cap(a: string, b: string, c: string) {
    if (a + b === lastCap) return;
    lastCap = a + b;
    capSmall.textContent = a;
    capTitle.textContent = b;
    capSub.textContent = c;
  }

  function setActive(next: number) {
    if (next === active) return;
    const from = layers.map((layer) => layer.focus);
    active = next;
    transition = { start: performance.now(), from };

    stageEl.style.setProperty("--c", next < 0 ? "var(--teal)" : CHAPTERS[next].accent);

    for (const layer of layers) {
      layer.el.classList.toggle("active", next >= 0 && layer.app === next);
    }

    if (next < 0) {
      cap("PORTFOLIO", "Bianka’s Portfolio", "Scroll to take the device apart.");
    } else {
      const chapter = CHAPTERS[next];
      const line = specLine(chapter.id);
      cap(`${String(next + 1).padStart(2, "0")} / ${line.title}`, chapter.title, chapter.caption);
    }

    dotButtons.forEach((button, index) => {
      if (index === next) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function renderScene(introProgress: number) {
    const mobile = !desktopQuery.matches;
    const pose = teardownPose(introProgress * 0.26, 0, 0, 0, mobile);
    const explode = pose.explode;
    const dim = 0.8 * introProgress;
    const spread = mobile ? 0.5 : 1;

    group.rotation.set(...pose.rotation);
    group.position.set(0, pose.position[1], pose.position[2]);
    group.scale.setScalar(pose.scale);

    for (const layer of layers) {
      const focus = layer.focus;
      const base =
        layer === last ? 1 - 0.88 * explode : layer === first ? 1 - 0.4 * explode : 0.92;
      const opacity = base * (1 - dim * (1 - focus) * (layer.app < 0 ? 1.1 : 1));

      layer.group.position.z =
        layer.stackedZ + (layer.explodedZ * spread - layer.stackedZ) * explode + focus * 0.45;
      layer.group.scale.setScalar(1 + 0.04 * focus);

      for (const { m, b } of layer.ms) {
        m.opacity = clamp01(b * opacity);
        if (m instanceof THREE.MeshStandardMaterial && b === 1) {
          m.userData.e = m.userData.e ?? m.emissiveIntensity;
          m.emissiveIntensity = m.userData.e + 0.7 * focus;
        }
      }
    }

    group.updateMatrixWorld(true);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (width > 1 && height > 1) {
      for (const layer of layers) {
        const focus = layer.focus;
        V.set(layer.labelX - layer.group.position.x, layer.labelY - layer.group.position.y, 0)
          .applyMatrix4(layer.group.matrixWorld)
          .project(stage.camera);
        const labelX = (V.x * 0.5 + 0.5) * width;
        const labelY = (-V.y * 0.5 + 0.5) * height;
        const isActive = layer.el.classList.contains("active");

        if (mobile && isActive) {
          layer.el.style.textAlign = "left";
          layer.el.style.transform = `translate(12px, ${Math.round(height - 12)}px) translateY(-100%)`;
        } else if (mobile) {
          const labelWidth = layer.el.offsetWidth;
          const labelHeight = layer.el.offsetHeight;
          const x = Math.max(labelWidth + 8, Math.min(width - 8, labelX));
          const y = Math.max(labelHeight / 2 + 8, Math.min(height - labelHeight / 2 - 8, labelY));
          layer.el.style.textAlign = "right";
          layer.el.style.transform = `translate(${x}px, ${y}px) translate(-100%, -50%)`;
        } else {
          layer.el.style.textAlign = "right";
          layer.el.style.transform = `translate(${labelX}px, ${labelY}px) translate(-100%, -50%)`;
        }

        const opacity = mobile
          ? (layer.app < 0 ? 0.14 : 0.16 + 0.69 * focus) * explode
          : (layer.app < 0 ? 0.5 : 1) * explode * (1 - dim * 0.7 * (1 - focus));
        layer.el.style.opacity = String(clamp01(opacity));

        if (layer.app >= 0) {
          layer.el.tabIndex = opacity > 0.05 ? 0 : -1;
          layer.el.style.pointerEvents = opacity > 0.05 ? "auto" : "none";
        }
      }
    }

    pb.style.width = `${clamp01(scrollY / maxScroll) * 100}%`;
    hint.style.opacity = introProgress < 0.02 ? "1" : "0";

    stage.renderer.render(stage.scene, stage.camera);
  }

  if (reducedMotion) {
    document.body.classList.add("static-fallback");
    setProgress(100);
    renderScene(1);
    finishLoading();
  } else {
    setActive(-1);

    const visible = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (entry.isIntersecting) visible.add(index);
          else visible.delete(index);
        }
        let next = -1;
        for (const index of visible) next = Math.max(next, index);
        setActive(next);
      },
      { rootMargin: "-49.5% 0px -49.5% 0px", threshold: 0 },
    );
    for (const section of chapterSections) observer.observe(section);

    let introSmooth = 0;
    let lastFrame = performance.now();
    let firstFrame = true;

    function frame(now: number) {
      const dt = Math.min(0.064, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      const introTarget = clamp01(scrollY / introHeight);
      introSmooth += (introTarget - introSmooth) * (1 - Math.exp(-dt / 0.045));
      if (Math.abs(introTarget - introSmooth) < 0.0005) introSmooth = introTarget;

      if (transition) {
        const elapsed = clamp01((now - transition.start) / 750);
        const mix = ease(elapsed);
        layers.forEach((layer, index) => {
          const to = active >= 0 && layer.app === active ? 1 : 0;
          layer.focus = transition!.from[index] + (to - transition!.from[index]) * mix;
        });
        if (elapsed >= 1) {
          for (const layer of layers) layer.focus = active >= 0 && layer.app === active ? 1 : 0;
          transition = null;
        }
      }

      renderScene(introSmooth);

      if (firstFrame) {
        firstFrame = false;
        setProgress(100);
        finishLoading();
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }
}
