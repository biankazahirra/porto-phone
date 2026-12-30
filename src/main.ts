import * as THREE from "three";
import { CHAPTERS, CLOSING_COPY } from "./content/cv";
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

const DECOR: Record<string, string> = {
  glass: "FRONT GLASS",
  camera: "CAMERA",
  back: "BACK COVER",
};

function labelFor(layer: Layer) {
  if (layer.app < 0) {
    const short = DECOR[layer.id] ?? layer.id.toUpperCase();
    return { short, detail: "decor", detailShort: "decor" };
  }
  const chapter = CHAPTERS[layer.app];
  const line = specLine(chapter.id);
  return { short: line.title, detail: line.detail, detailShort: line.detailShort };
}

function caseStudyLink(href?: string): string {
  return href ? `<a class="case-study-link" href="${href}">${href.startsWith("https://github.com/") ? "View repository" : "View case study"}</a>` : "";
}

const circuitTrace = `<svg class="circuit-trace" aria-hidden="true" focusable="false" viewBox="0 0 116 16">
  <path d="M3 13h61l10-10h38" fill="none" stroke="currentColor"/>
  <g fill="currentColor"><circle cx="3" cy="13" r="2"/><circle cx="112" cy="3" r="2"/></g>
</svg>`;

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
          return `<article><h3>${item.title}</h3><p>${item.description}</p><p>${item.stack.join(", ")}</p>${caseStudyLink(item.href)}</article>`;
        case "timeline":
          return `<article><p><small>${item.period}</small></p><h3>${item.title}</h3><p>${item.description}</p></article>`;
        case "action":
          return `<p><a href="${item.href}">${item.label}</a></p>`;
        case "call":
          return `<p>${item.title}: ${item.from}</p>`;
      }
    })
    .join("");
  return `<section id="cv-${ch.id}" style="--c:${ch.accent}">${circuitTrace}<h2>${ch.title}</h2><p>${ch.caption}</p><p class="cv-why">${ch.why}</p>${items}</section>`;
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
      return `<div class="card"><b>${item.title}</b><p>${item.description}</p><p class="mut">${item.stack.join(" · ")}</p>${caseStudyLink(item.href)}</div>`;
    case "timeline":
      return `<div class="tl"><small>${item.period}</small><b>${item.title}</b><p>${item.description}</p></div>`;
    case "action":
      return `<a class="tg action-link" href="${item.href}"><b>${item.label}</b></a>`;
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
      ${circuitTrace}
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

const closingSection = document.createElement("section");
closingSection.className = "closing";
closingSection.id = "closing";
const closingTitle = document.createElement("h1");
closingTitle.textContent = CLOSING_COPY.headline;
const closingSupport = document.createElement("p");
closingSupport.textContent = CLOSING_COPY.supporting;
const closingActions = document.createElement("nav");
closingActions.className = "closing-actions";
closingActions.setAttribute("aria-label", "Contact and CV");
const cvLink = document.createElement("a");
cvLink.className = "tg action-link";
cvLink.href = "/Bianka_Zahirra_Putri_Master_CV.pdf";
cvLink.download = "";
cvLink.textContent = "Download CV (PDF)";
closingActions.appendChild(cvLink);
const moreWaysLink = document.createElement("a");
moreWaysLink.className = "closing-more";
moreWaysLink.href = "#chapter-contact";
moreWaysLink.textContent = CLOSING_COPY.moreWays;
closingActions.appendChild(moreWaysLink);
const repeatButton = document.createElement("button");
repeatButton.className = "closing-repeat";
repeatButton.type = "button";
repeatButton.textContent = CLOSING_COPY.repeat;
repeatButton.addEventListener("click", () => window.scrollTo({
  top: 0,
  behavior: reducedMotion ? "auto" : "smooth",
}));
closingSection.append(closingTitle, closingSupport, closingActions, repeatButton);
chapterList.parentElement!.appendChild(closingSection);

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
  const picker = document.querySelector<HTMLButtonElement>("#chapter-picker")!;
  const sheet = document.querySelector<HTMLDialogElement>("#chapter-sheet")!;
  const chapterMenu = sheet.querySelector("nav")!;
  const chapterNames = CHAPTERS.map((chapter, index) =>
    `${String(index + 1).padStart(2, "0")}/${String(CHAPTERS.length).padStart(2, "0")} · ${chapter.component} — ${chapter.title}`
  );
  const options = chapterNames.map((name, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.style.setProperty("--c", CHAPTERS[index].accent);
    button.addEventListener("click", () => {
      sheet.close();
      jumpToChapter(index);
    });
    chapterMenu.appendChild(button);
    return button;
  });
  picker.addEventListener("click", () => {
    sheet.showModal();
    (options.find((button) => button.hasAttribute("aria-current")) ?? options[0]).focus();
  });
  desktopQuery.addEventListener("change", () => {
    if (desktopQuery.matches && sheet.open) sheet.close();
  });
  const stage = createStage(canvas);
  setProgress(32);

  const group = new THREE.Group();
  const baseLayers = buildLayers();
  const V = new THREE.Vector3();

  const leaderSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  leaderSvg.classList.add("leaders");
  leaderSvg.setAttribute("aria-hidden", "true");
  leaderSvg.setAttribute("preserveAspectRatio", "none");
  stageEl.appendChild(leaderSvg);
  const statusEl = document.createElement("div");
  statusEl.className = "closing-status";
  statusEl.setAttribute("aria-live", "polite");
  statusEl.hidden = true;
  stageEl.appendChild(statusEl);

  const layers = baseLayers.map((layer) => {
    const text = labelFor(layer);
    const el = document.createElement(layer.app < 0 ? "div" : "button");
    el.className = "lb";
    el.style.setProperty("--c", layer.accent);
    el.innerHTML = `<span class="lb-short"></span><small></small>`;
    el.querySelector(".lb-short")!.textContent = text.short;
    const detail = el.querySelector("small")!;
    detail.textContent = text.detailShort;
    detail.setAttribute("aria-label", text.detail);
    if (layer.app >= 0) {
      const chapter = CHAPTERS[layer.app];
      if (el instanceof HTMLButtonElement) {
        el.type = "button";
        el.setAttribute("aria-label", `Open ${chapter.title}: ${text.short}. ${text.detail}`);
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

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    line.setAttribute("stroke", layer.accent);
    line.setAttribute("stroke-width", "1");
    dot.setAttribute("r", "2.2");
    dot.setAttribute("fill", layer.accent);
    leaderSvg.append(line, dot);
    return { ...layer, el, line, dot, ms, focus: 0 };
  });

  for (const layer of layers) group.add(layer.group);
  stage.scene.add(group);
  setProgress(70);

  const first = layers[0];
  const last = layers[layers.length - 1];

  let active = -2;
  let closingTarget = false;
  let closingMs = 0;
  const display = layers.find((layer) => layer.id === "display");
  let reflectionStart = 0;
  let screenOn = false;
  let reflectionStep = -1;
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


    picker.textContent = closingTarget ? CLOSING_COPY.captionCode : chapterNames[next] ?? "Choose chapter";
    options.forEach((button, index) => {
      if (index === next && !closingTarget) button.setAttribute("aria-current", "location");
      else button.removeAttribute("aria-current");
    });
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
    group.position.set(mobile ? 0 : 0.48, pose.position[1], pose.position[2]);
    group.scale.setScalar(pose.scale);

    const closingTime = reducedMotion && closingTarget ? 1150 : closingMs;
    const closingProgress = clamp01(closingTime / 1150);
    const labelsReady = explode > 0.5 && !closingTarget && closingProgress < 0.2;
    const rotateProgress = ease(clamp01((closingTime - 790) / 210));
    const screenProgress = clamp01((closingTime - 1000) / 150);
    if (closingTarget || closingMs > 0) {
      group.rotation.set(
        pose.rotation[0] * (1 - rotateProgress),
        pose.rotation[1] * (1 - rotateProgress),
        pose.rotation[2] * (1 - rotateProgress),
      );
      group.position.set(mobile ? 0 : 0.48, pose.position[1] * (1 - closingProgress), 0);
    }

    for (const [layerIndex, layer] of layers.entries()) {
      const focus = layer.focus;
      const base =
        layer === last ? 1 - 0.88 * explode : layer === first ? 1 - 0.4 * explode : 0.92;
      const normalOpacity = base * (1 - dim * (1 - focus) * (layer.app < 0 ? 1.1 : 1));
      const reverseIndex = layers.length - layerIndex - 1;
      const layerAssembly = closingTarget || closingMs > 0
        ? ease(clamp01((closingTime - reverseIndex * 65) / 260))
        : 0;
      const opacity = normalOpacity + (1 - normalOpacity) * layerAssembly;

      layer.group.position.z =
        layer.stackedZ + (layer.explodedZ * spread - layer.stackedZ) * explode + focus * 0.45;
      if (closingTarget || closingMs > 0) {
        layer.group.position.z += (layer.stackedZ - layer.group.position.z) * layerAssembly;
        if (layer.id === "display") layer.group.position.z += 0.035 * screenProgress;
      }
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

    if (!mobile && width > 1 && height > 1) {
      const projected = layers.map((layer) => {
        V.set(layer.labelX - layer.group.position.x, layer.labelY - layer.group.position.y, 0)
          .applyMatrix4(layer.group.matrixWorld)
          .project(stage.camera);
        const labelX = (V.x * 0.5 + 0.5) * width;
        const labelY = (-V.y * 0.5 + 0.5) * height;
        return { layer, anchorX: labelX, anchorY: labelY };
      }).sort((a, b) => a.anchorY - b.anchorY);
      const railX = 8;
      const railWidth = Math.max(80, Math.floor(width * (mobile ? 0.44 : 0.34)) - railX);
      const gap = 4;
      const heights = projected.map(({ layer }) => {
        layer.el.style.width = `${railWidth}px`;
        return layer.el.getBoundingClientRect().height;
      });
      const total = heights.reduce((sum, height) => sum + height, 0) + gap * (heights.length - 1);
      const top = Math.max(8, (height - total) / 2);
      const positions: number[] = [];
      projected.forEach((item, index) => {
        const preferred = item.anchorY - heights[index] / 2;
        positions[index] = Math.max(index ? positions[index - 1] + heights[index - 1] + gap : top, preferred);
      });
      const bottom = height - 8;
      if (positions.length) {
        positions[positions.length - 1] = Math.min(positions.at(-1)!, bottom - heights.at(-1)!);
        for (let index = positions.length - 2; index >= 0; index--) {
          positions[index] = Math.min(positions[index], positions[index + 1] - gap - heights[index]);
        }
        if (positions[0] < 8) {
          const shift = 8 - positions[0];
          positions.forEach((value, index) => (positions[index] = value + shift));
        }
      }
      leaderSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      for (const [index, item] of projected.entries()) {
        const { layer, anchorX, anchorY } = item;
        const labelY = positions[index];
        layer.el.style.left = `${railX}px`;
        layer.el.style.top = `${labelY}px`;
        const labelRect = layer.el.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const labelRight = labelRect.right - stageRect.left;
        layer.line.setAttribute("x1", String(labelRight));
        layer.line.setAttribute("y1", String(labelY + labelRect.height / 2));
        layer.line.setAttribute("x2", String(Math.max(labelRight + 4, anchorX)));
        layer.line.setAttribute("y2", String(anchorY));
        layer.dot.setAttribute("cx", String(anchorX));
        layer.dot.setAttribute("cy", String(anchorY));
        const opacity = (layer.app >= 0 && layer.app === active ? 1 : 0.5) * explode * (1 - closingProgress);
        layer.el.style.opacity = String(clamp01(opacity));
        layer.line.style.opacity = String(clamp01(opacity));
        layer.dot.style.opacity = String(clamp01(opacity));
        if (layer.el instanceof HTMLButtonElement && layer.el.disabled === labelsReady) {
          layer.el.disabled = !labelsReady;
        }
      }
    }

    const nextScreenOn = screenProgress > 0;
    let nextStep = -1;
    if (closingTarget && screenProgress === 1) {
      const now = performance.now();
      if (!reflectionStart) reflectionStart = now;
      nextStep = reducedMotion ? 18 : Math.min(32, Math.floor((now - reflectionStart) / 32));
    } else {
      reflectionStart = 0;
    }
    if (nextScreenOn !== screenOn || nextStep !== reflectionStep) {
      screenOn = nextScreenOn;
      reflectionStep = nextStep;
      display?.setClosingScreen?.(screenOn, reflectionStep / 32);
    }
    const statusIndex = closingTime < 760 ? 0 : closingTime < 1000 ? 1 : 2;
    statusEl.textContent = CLOSING_COPY.statuses[statusIndex];
    statusEl.hidden = closingTime <= 0 || closingTime >= 1150;

    pb.style.width = `${clamp01(scrollY / maxScroll) * 100}%`;
    const hintText = labelsReady ? "Select a → label to jump to its section." : "scroll";
    if (hint.textContent !== hintText) hint.textContent = hintText;
    hint.classList.toggle("label-hint", labelsReady);
    hint.hidden = !labelsReady && (introProgress >= 0.02 || closingTarget);

    stage.renderer.render(stage.scene, stage.camera);
  }

  if (reducedMotion) {
    document.body.classList.add("static-fallback");
    setProgress(100);
    closingTarget = true;
    closingMs = 1150;
    stageEl.classList.add("closing-active");
    cap(CLOSING_COPY.captionCode, CLOSING_COPY.captionTitle, "");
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

    // Let the sticky mobile stage slide up if the closing content needs more room.
    new ResizeObserver(([entry]) => {
      stageEl.style.setProperty("--closing-height", `${entry.borderBoxSize[0].blockSize}px`);
    }).observe(closingSection, { box: "border-box" });

    const closingObserver = new IntersectionObserver((entries) => {
      const entering = entries.some((entry) => entry.isIntersecting);
      closingTarget = entering;
      if (entering) {
        setActive(CHAPTERS.length - 1);
        stageEl.classList.add("closing-active");
        cap(CLOSING_COPY.captionCode, CLOSING_COPY.captionTitle, "");
      } else {
        stageEl.classList.remove("closing-active");
        if (active === CHAPTERS.length - 1) {
          setActive(active);
          const contact = CHAPTERS[CHAPTERS.length - 1];
          const line = specLine(contact.id);
          cap(`${String(CHAPTERS.length).padStart(2, "0")} / ${line.title}`, contact.title, contact.caption);
        }
      }
    }, { rootMargin: "-49.5% 0px -49.5% 0px", threshold: 0 });
    closingObserver.observe(closingSection);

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

      if (!reducedMotion) {
        closingMs = Math.max(0, Math.min(1150, closingMs + dt * 1000 * (closingTarget ? 1 : -1)));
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
