import * as THREE from "three";
import { CHAPTERS } from "./content/cv";
import { specLine } from "./content/labels";
import { buildLayers, type Layer } from "./scene/layers";
import { CHAPTER_COUNT, chapterAt, chapterPivot, S0, SG, stepTarget } from "./scene/paging";
import { createStage } from "./scene/stage";
import { clamp01, ease, teardownPose } from "./scene/teardown";
import "./styles/global.css";

const stageEl = document.querySelector<HTMLElement>("#stage")!;
const canvas = document.querySelector<HTMLCanvasElement>("#gl")!;
const loading = document.querySelector<HTMLElement>("#loading")!;
const nogl = document.querySelector<HTMLElement>("#nogl")!;
const pb = document.querySelector<HTMLElement>("#pb")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const skipBtn = document.querySelector<HTMLButtonElement>("#skip")!;
const capEl = document.querySelector<HTMLElement>("#cap")!;
const capSmall = document.querySelector<HTMLElement>("#cap small")!;
const capTitle = document.querySelector<HTMLElement>("#cap b")!;
const capSub = document.querySelector<HTMLElement>("#cap span")!;
const rd = document.querySelector<HTMLElement>("#rd")!;
const cv = document.querySelector<HTMLElement>("#cv")!;
const scrollSpace = document.querySelector<HTMLElement>("#space")!;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

if (!webglAvailable) {
  document.body.classList.add("no-webgl");
  loading.hidden = true;
  nogl.hidden = false;
} else {
  const stage = createStage(canvas);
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
        el.addEventListener("click", () => {
          jumpTo(chapterPivot(layer.app));
        });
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

    return { ...layer, el, ms };
  });

  for (const layer of layers) group.add(layer.group);
  stage.scene.add(group);

  const first = layers[0];
  const last = layers[layers.length - 1];

  type Panel = { el: HTMLElement; scroller: HTMLElement; items: HTMLElement[]; app: number };
  const panels: Panel[] = [];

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

  CHAPTERS.forEach((ch, i) => {
    const rp = document.createElement("div");
    rp.className = "rp";
    rp.style.setProperty("--c", ch.accent);
    const line = specLine(ch.id);
    rp.innerHTML = `<div class="rh"><i></i><div><small>${line.title}</small>${ch.title}</div></div><div class="rw"><div class="rb"></div></div>`;
    const body = rp.querySelector(".rb") as HTMLElement;
    const why = document.createElement("div");
    why.className = "it why";
    why.textContent = ch.why;
    body.appendChild(why);
    for (const item of ch.items) {
      const div = document.createElement("div");
      div.className = "it";
      div.innerHTML = itemHtml(item);
      body.appendChild(div);
    }
    rd.appendChild(rp);
    const items = [...body.querySelectorAll<HTMLElement>(".it")];
    items.forEach((item, n) => {
      item.style.transitionDelay = `${Math.min(n, 8) * 40}ms`;
    });
    panels.push({ el: rp, scroller: rp.querySelector(".rw")!, items, app: i });
  });

  const dots = document.createElement("nav");
  dots.className = "dots";
  dots.setAttribute("aria-label", "Chapters");
  const dotButtons = CHAPTERS.map((chapter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Go to ${chapter.title}`);
    button.addEventListener("click", () => jumpTo(chapterPivot(index)));
    dots.appendChild(button);
    return button;
  });
  rd.appendChild(dots);

  let scrollRange = Math.max(1, scrollSpace.offsetHeight - innerHeight);

  let target = 0;
  let current = 0;
  let lockedUntil = 0;
  let lastAi = -1;
  let lastWidth = innerWidth;
  let pointerX = 0;
  let pointerY = 0;
  let mx = 0;
  let my = 0;
  let lastCap = "";

  const mobile = () => innerWidth / innerHeight < 0.9;

  const activeScroller = () => panels.find((panel) => panel.app === chapterAt(target))?.scroller;

  function canScroll(scroller: HTMLElement | undefined, direction: number) {
    if (!scroller) return false;
    const max = scroller.scrollHeight - scroller.clientHeight;
    if (max <= 1) return false;
    return direction > 0 ? scroller.scrollTop < max - 1 : scroller.scrollTop > 1;
  }

  function jumpTo(p: number) {
    lockedUntil = performance.now() + 800;
    scrollTo({
      top: clamp01(p) * scrollRange,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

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
    const asp = innerWidth / innerHeight;
    const sh = matchMedia("(min-width:900px)").matches ? ease(clamp01((p - 0.26) / 0.04)) : 0;
    if (matchMedia("(min-width:900px)").matches) {
      capEl.style.left = `${4 + 49 * sh}vw`;
      capEl.style.top = `${5 - 4 * sh}vh`;
      capEl.style.width = `${28 - 3 * sh}vw`;
    } else {
      capEl.style.left = "";
      capEl.style.top = "";
      capEl.style.width = "";
    }

    const pose = teardownPose(p, mx, my, time, mob);
    group.rotation.set(...pose.rotation);
    group.position.set(-sh * asp * 5.05 * 0.17, pose.position[1], pose.position[2]);
    group.scale.setScalar(pose.scale);

    const ai = chapterAt(p);
    const t2 = ai < 0 ? 0 : (p - S0 - ai * SG) / SG;
    const k =
      ai < 0
        ? 0
        : ease(clamp01(t2 / 0.15)) * (ai < CHAPTER_COUNT - 1 ? 1 - ease(clamp01((t2 - 0.88) / 0.12)) : 1);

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

    }

    group.updateMatrixWorld(true);
    for (const layer of layers) {
      const f = layer.app === ai ? k : 0;
      V.set(layer.labelX - layer.group.position.x, layer.labelY - layer.group.position.y, 0)
        .applyMatrix4(layer.group.matrixWorld)
        .project(stage.camera);
      const labelX = (V.x * 0.5 + 0.5) * innerWidth;
      const labelY = (-V.y * 0.5 + 0.5) * innerHeight;
      if (mob && layer.app === ai) {
        const left = Math.max(8, Math.min(innerWidth - layer.el.offsetWidth - 8, labelX - layer.el.offsetWidth));
        const top = Math.max(76, Math.min(innerHeight * 0.52 - 30, labelY));
        layer.el.style.textAlign = "left";
        layer.el.style.transform = `translate(${left}px, ${top}px) translateY(-50%)`;
      } else {
        layer.el.style.textAlign = "right";
        layer.el.style.transform = `translate(${labelX}px, ${labelY}px) translate(-100%, -50%)`;
      }
      const labelOpacity = mob
        ? f
        : (layer.app < 0 ? 0.5 : 1) * x * (1 - dim * 0.7 * (1 - f));
      layer.el.style.opacity = String(clamp01(labelOpacity));
      if (layer.app >= 0) {
        layer.el.tabIndex = labelOpacity > 0.05 ? 0 : -1;
        layer.el.style.pointerEvents = labelOpacity > 0.05 ? "auto" : "none";
      }
    }

    pb.style.width = `${p * 100}%`;
    hint.style.opacity = p < 0.02 ? "1" : "0";

    rd.style.opacity = String(k);
    rd.classList.toggle("on", k > 0.8);
    dots.style.visibility = k > 0.3 ? "visible" : "hidden";
    if (ai !== lastAi) {
      lastAi = ai;
      for (const panel of panels) {
        const active = panel.app === ai;
        panel.el.style.visibility = active ? "visible" : "hidden";
        if (active) {
          panel.scroller.scrollTop = 0;
          panel.items.forEach((item) => item.classList.add("on"));
        } else {
          panel.items.forEach((item) => item.classList.remove("on"));
        }
      }
      rd.style.setProperty("--c", ai < 0 ? "var(--teal)" : CHAPTERS[ai].accent);
      dotButtons.forEach((button, n) => {
        if (n === ai) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }

    if (p < 0.1) cap("PORTFOLIO", "Bianka’s Portfolio", "Scroll to explore my work and experience.");
    else if (p < S0) cap("TEARDOWN", "Let's look inside.", "Every component is a chapter of my CV.");
    else {
      const chapter = CHAPTERS[ai];
      const line = specLine(chapter.id);
      cap(`${String(ai + 1).padStart(2, "0")} / ${line.title}`, chapter.title, chapter.caption);
    }

    stage.renderer.render(stage.scene, stage.camera);
  }

  function syncTarget() {
    const next = Math.max(1, scrollSpace.offsetHeight - innerHeight);
    if (innerWidth !== lastWidth || Math.abs(next - scrollRange) > 160) {
      scrollRange = next;
      lastWidth = innerWidth;
    }
    target = clamp01(scrollY / scrollRange);
  }

  addEventListener("resize", () => {
    stage.resize();
    syncTarget();
  });

  if (reducedMotion) {
    document.body.classList.add("static-fallback");
    apply(0.26, 0);
    loading.hidden = true;
  } else {
    addEventListener("scroll", syncTarget, { passive: true });

    let wheelReady = true;
    let wheelIdle = 0;

    addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey || Math.abs(event.deltaY) < 2) return;
        const direction: 1 | -1 = event.deltaY > 0 ? 1 : -1;
        const scroller = activeScroller();
        const overPanel = event.target instanceof Node && rd.contains(event.target);
        if (overPanel && canScroll(scroller, direction)) return;

        event.preventDefault();
        clearTimeout(wheelIdle);
        wheelIdle = window.setTimeout(() => {
          wheelReady = true;
        }, 160);
        if (!wheelReady || performance.now() < lockedUntil) return;

        wheelReady = false;
        jumpTo(stepTarget(target, direction));
      },
      { passive: false },
    );

    let touchStartY = 0;
    let touchStepped = false;
    let touchOnControl = false;

    stageEl.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) return;
        touchStartY = event.touches[0].clientY;
        touchStepped = false;
        touchOnControl =
          event.target instanceof Element && event.target.closest("button, a") !== null;
      },
      { passive: true },
    );

    stageEl.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length !== 1 || touchOnControl) return;
        const distance = touchStartY - event.touches[0].clientY;
        const direction: 1 | -1 = distance >= 0 ? 1 : -1;
        const scroller = activeScroller();
        const overPanel = event.target instanceof Node && rd.contains(event.target);
        if (overPanel && canScroll(scroller, direction)) return;

        event.preventDefault();
        if (touchStepped || Math.abs(distance) < 24 || performance.now() < lockedUntil) return;
        touchStepped = true;
        jumpTo(stepTarget(target, direction));
      },
      { passive: false },
    );

    if (matchMedia("(pointer: fine)").matches) {
      addEventListener("pointermove", (event) => {
        pointerX = (event.clientX / innerWidth) * 2 - 1;
        pointerY = (event.clientY / innerHeight) * 2 - 1;
      });
    }

    syncTarget();
    current = target;

    let lastFrame = performance.now();

    function frame(now: number) {
      const dt = Math.min(0.064, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      const follow = innerWidth < 900 ? 22 : 16;
      current += (target - current) * (1 - Math.exp(-follow * dt));
      mx += (pointerX - mx) * 0.08;
      my += (pointerY - my) * 0.08;
      apply(current, now / 1000);
      requestAnimationFrame(frame);
    }

    loading.hidden = true;
    requestAnimationFrame(frame);
  }
}

skipBtn.addEventListener("click", () => {
  if (!webglAvailable || reducedMotion) {
    cv.querySelector("#cv-contact")?.scrollIntoView({ behavior: "auto" });
    return;
  }
  scrollTo({ top: 0.92 * Math.max(1, scrollSpace.offsetHeight - innerHeight), behavior: "smooth" });
});
