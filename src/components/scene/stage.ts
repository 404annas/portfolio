import {
  ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, DynamicDrawUsage, Euler, Group, InstancedMesh,
  Matrix4, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Plane, PointLight, Quaternion,
  Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COUNT, createFormations, seeded } from "./formations";

const PALETTE = ["#14545b", "#23787c", "#6fb3ae", "#f0a93c"].map((c) => new Color(c));
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Stage = ReturnType<typeof createStage>;

export function createStage(canvas: HTMLCanvasElement, still: boolean) {
  // Phones and tablets: lighter blocks, and nothing that has to chase the browser's own scrolling.
  const touch = matchMedia("(pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !touch;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.32;
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.z = 14;

  const key = new DirectionalLight("#fff4e0", 3);
  key.position.set(-5, 8, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.04;
  key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 });
  const rim = new PointLight("#f2b862", 60, 20);
  rim.position.set(6, -3, 3);
  scene.add(key, rim, new AmbientLight("#8cc7c2", 0.35));

  const geometry = new RoundedBoxGeometry(1, 1, 1, touch ? 1 : 2, 0.1);
  const material = new MeshStandardMaterial({ roughness: 0.38, metalness: 0.12 });
  const mesh = new InstancedMesh(geometry, material, COUNT);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const group = new Group();
  group.add(mesh);
  scene.add(group);

  const forms = createFormations();
  const rand = seeded(21);
  const scatter = new Float32Array(COUNT * 3);
  const drift = new Float32Array(COUNT * 3);
  const delay = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const a = rand() * Math.PI * 2, r = 6 + rand() * 7;
    scatter.set([Math.cos(a) * r, Math.sin(a) * r, (rand() - 0.5) * 12], i * 3);
    drift.set([rand() - 0.5, rand() - 0.5, rand() - 0.2], i * 3);
    delay[i] = rand() * 0.4;
  }

  let anchors: { form: number; y: number }[] = [];
  let covers: { top: number; bottom: number }[] = [];
  let footTop = Infinity, contactTop = 0;
  let load = still ? 1 : 0;
  let shownLoad = load;
  let released = still;
  let at = still ? 1 : 0;
  let narrow = false;
  let width = 0, height = 0;
  let rem = 1; // root font size relative to 16px
  let short = false, stacked = false; // phone held sideways; contact in one column
  let heroSpace = { top: 0, bottom: 1 }, textSpace = { top: 0, bottom: 1 }; // free pixels above the text on tall screens
  let contactEnd = 0;
  let docked = false, dockTop = 0; // canvas placed in the page behind the contact section
  let ratio = Math.min(devicePixelRatio, touch ? 1.35 : 1.75);
  let slow = 0, frames = 0;
  let paintedAt = -1;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  const view = { aspect: 1, travel: 0 };

  const pointer = new Vector2(0, 0);
  const eased = new Vector2(0, 0);
  let pointerOn = false;
  const ray = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3(), pos = new Vector3(), size = new Vector3();
  const quat = new Quaternion(), euler = new Euler(), matrix = new Matrix4(), color = new Color();

  function measure() {
    // The canvas keeps its full height while a phone's address bar comes and goes, so nothing jumps.
    const w = innerWidth, h = canvas.clientHeight || innerHeight;
    narrow = w <= innerHeight;
    short = innerHeight <= 520 && !narrow;
    stacked = w < 1024;
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    // Resizing clears the canvas, so only do it when the window really changed.
    if (w !== width || h !== height) {
      width = w; height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY };
    };
    anchors = [...document.querySelectorAll<HTMLElement>("[data-form]")].map((el) => {
      const b = box(el);
      return { form: Number(el.dataset.form), y: (b.top + b.bottom) / 2 };
    });
    // The cover fades in over most of a screen, and its rounded lower corners show the scene.
    covers = [...document.querySelectorAll("[data-cover]")].map((el) => {
      const b = box(el);
      return { top: b.top + h * 0.95, bottom: b.bottom - 72 };
    });
    const nav = 84 * rem;
    const title = document.querySelector<HTMLElement>(".hero h1");
    const tallest = Math.max(0, ...[...document.querySelectorAll<HTMLElement>(".capability-text")].map((el) => el.offsetHeight));
    heroSpace = { top: nav, bottom: Math.max(nav + 60, (title?.offsetTop ?? h * 0.5) - 14) };
    textSpace = { top: nav, bottom: Math.max(nav + 60, innerHeight * 0.9 - tallest - 10) };
    const foot = document.querySelector(".foot");
    const contact = document.querySelector("#contact");
    contactTop = contact ? box(contact).top : 0;
    contactEnd = contact ? box(contact).bottom : 0;
    footTop = foot ? box(foot).top : Infinity;
    dockTop = contactEnd - height + 48; // tucked under the footer's rounded corners
    if (docked) canvas.style.top = `${dockTop}px`;
    if (still) draw(0);
  }

  // On touch screens the block field sits in the page itself, so the browser scrolls it with the text.
  // The swap happens while the projects cover the canvas.
  function dock() {
    if (!touch || !released || !covers.length) return;
    const want = scrollY + height / 2 > (covers[0].top + covers[0].bottom) / 2;
    if (want === docked) return;
    docked = want;
    canvas.style.position = docked ? "absolute" : "";
    canvas.style.top = docked ? `${dockTop}px` : "";
    canvas.style.bottom = docked ? "auto" : "";
    at = target();
  }

  function target() {
    if (!released) return 0;
    if (docked) return forms.length - 1;
    const y = scrollY + innerHeight / 2;
    if (!anchors.length || y <= anchors[0].y) return 1;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i], b = anchors[i + 1];
      // Hold each shape while its text is being read, morph in between.
      if (y < b.y) return mix(a.form, b.form, smooth(clamp(((y - a.y) / (b.y - a.y) - 0.25) / 0.5)));
    }
    return anchors[anchors.length - 1].form;
  }

  function draw(dt: number) {
    clock += dt;
    const goal = target();
    const rate = at < 1 ? 2.4 : 5;
    at = still ? goal : mix(at, goal, 1 - Math.exp(-dt * rate));
    if (Math.abs(at - goal) < 0.002) at = goal;
    shownLoad = mix(shownLoad, load, 1 - Math.exp(-dt * 14));

    const i0 = Math.min(Math.floor(at), forms.length - 2);
    const t = at - i0;
    const A = forms[i0], B = forms[i0 + 1];
    // Scroll distance pushes the tunnel past the viewer, slightly behind the finger.
    view.travel = mix(view.travel, (scrollY / height) * 11, 1 - Math.exp(-dt * 7));
    view.aspect = width / height;
    A.animate?.(A.data, clock, view);
    B.animate?.(B.data, clock, view);

    const e = smooth(t);
    eased.lerp(pointer, 1 - Math.exp(-dt * 4));
    const p = (k: "rx" | "ry" | "scale" | "x" | "y") => mix(A.pose[k], B.pose[k], e);
    // Below the loader and above the contact field the object sits beside or over the text.
    const centred = i0 === 0 ? 1 - e : i0 === 5 ? e : i0 > 5 ? 1 : 0;
    const inside = i0 === 5 ? e : i0 === 6 ? 1 - e : 0; // how far into the tunnel we are
    // The hero letter takes the space left between the navbar and the buttons.
    const unit = 8.83 / height; // world units per pixel at the letter
    const top = 4.41 - (short ? 84 : 112 * rem) * unit, bottom = -4.41 + (short ? 28 : 135 * rem) * unit;
    const fit = Math.min(1.05, (top - bottom) / 5.5, view.aspect * 0.72);
    // The block field rides up on top of the footer as it slides in.
    const lift = i0 === 6 && !docked ? Math.max(0, scrollY + height - footTop) * e : 0;
    // The field also arrives together with the contact section, never behind other text.
    // In one column it stays in the empty space under the form.
    const wait = i0 === 6 && !docked ? Math.max(0, stacked ? (contactEnd - height - scrollY) / 0.9 : contactTop - scrollY) * e : 0;
    // Shifting the picture, not the blocks, keeps the view from above.
    const shift = lift * 0.9 - wait * 0.9;
    if (shift) camera.setViewOffset(width, height, 0, shift, width, height);
    else if (camera.view?.enabled) camera.clearViewOffset();
    const hero = i0 === 0 ? (narrow ? 1 : e) : i0 === 1 ? 1 - e : 0;
    if (narrow) {
      // Tall screens: the object fills the free space between the navbar and the text.
      const place = (space: typeof heroSpace, tall: number, wide: number) => ({
        y: 4.41 - ((space.top + space.bottom) / 2) * unit,
        size: Math.min(1.5, ((space.bottom - space.top) * unit) / tall, (view.aspect * 8.83) / wide),
      });
      const a = place(textSpace, 3.9, 4.4), b = place(heroSpace, 3.7, 3.7);
      group.position.set(0, mix(mix(a.y, b.y, hero), p("y"), centred), 0);
      group.scale.setScalar(p("scale") * mix(0.58 * mix(a.size, b.size, hero), 0.85, centred));
    } else {
      // Wide screens: the object keeps to the right and shrinks before it would touch the edge.
      const k = mix(Math.min(1, Math.max(0.6, view.aspect / 1.7)) * (short ? 0.86 : 1), 1, centred);
      const x = Math.min(p("x"), mix(view.aspect * 4.415 - 4 * k, 99, centred));
      group.position.set(x, mix(p("y") - (short ? 0.6 * (1 - centred) : 0), (short ? (top + bottom) / 2 : top - 2.75 * fit), hero), 0);
      group.scale.setScalar(mix(p("scale") * k, fit, hero));
    }
    group.rotation.set(
      p("rx") - eased.y * mix(0.16, 0.07, inside),
      p("ry") + Math.sin(clock * 0.35) * mix(0.22, 0.03, inside) + eased.x * mix(0.3, 0.09, inside) + (released ? 0 : clock * 0.5) + (i0 === 0 && released ? (1 - e) * 2 : 0),
      0,
    );
    group.updateMatrixWorld();

    let near = false;
    if (pointerOn && released && at >= 1 && inside < 0.3) {
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(plane, hit)) { group.worldToLocal(hit); near = true; }
    }

    for (let i = 0; i < COUNT; i++) {
      const j = i * 4, k = i * 3;
      const u = clamp((t - delay[i]) / 0.6);
      const m = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      const fly = Math.sin(Math.PI * u) * 2.6;
      pos.set(
        mix(A.data[j], B.data[j], m) + drift[k] * fly,
        mix(A.data[j + 1], B.data[j + 1], m) + drift[k + 1] * fly,
        mix(A.data[j + 2], B.data[j + 2], m) + drift[k + 2] * fly,
      );
      let s = mix(A.data[j + 3], B.data[j + 3], m);
      let spin = Math.sin(Math.PI * u) * 1.8;
      if (shownLoad < 0.999) {
        // Blocks land bottom row first as loading advances.
        const landed = easeOut(clamp((shownLoad * 1.35 - (i / COUNT) * 1.0) / 0.35));
        pos.set(mix(scatter[k], pos.x, landed), mix(scatter[k + 1], pos.y, landed), mix(scatter[k + 2], pos.z, landed));
        spin += (1 - landed) * 5;
        s *= mix(0.45, 1, landed);
      }
      if (near) {
        const dx = pos.x - hit.x, dy = pos.y - hit.y, d = Math.hypot(dx, dy);
        if (d < 1.3) {
          const f = (1 - d / 1.3) ** 2;
          pos.x += (dx / (d + 0.01)) * f * 0.6;
          pos.y += (dy / (d + 0.01)) * f * 0.6;
          pos.z += f * 0.9 * (0.4 + delay[i] * 2);
          spin += f * 0.9;
        }
      }
      quat.setFromEuler(euler.set(spin * drift[k] * 2, spin * drift[k + 1] * 2, 0));
      mesh.setMatrixAt(i, matrix.compose(pos, quat, size.setScalar(Math.max(s, 0.0001))));
      if (at !== paintedAt) mesh.setColorAt(i, color.copy(PALETTE[A.tint[i]]).lerp(PALETTE[B.tint[i]], m));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor && at !== paintedAt) mesh.instanceColor.needsUpdate = true;
    paintedAt = at;
    renderer.render(scene, camera);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const gap = now - last;
    const dt = Math.min(gap / 1000, 0.1);
    last = now;
    if (document.documentElement.hasAttribute("data-menu")) return; // the menu covers everything
    dock();
    if (docked && dockTop > scrollY + height + 80) return;
    // Nothing to see while an opaque section fills the screen.
    if (covers.some((c) => c.top <= scrollY && c.bottom >= scrollY + height)) return;
    // Trade sharpness for smoothness when the graphics chip can't keep up.
    if (released && gap < 250) {
      frames++;
      // Browsers cap pages at 30 fps (33 ms) on low battery; that is not a slow chip.
      if (gap > (touch ? 28 : 40)) slow++;
      if (frames === 40) {
        if (slow > 16 && ratio > 0.8) {
          ratio = Math.max(0.8, ratio * 0.8);
          renderer.setPixelRatio(ratio);
        } else if (slow > 16 && renderer.shadowMap.enabled) {
          renderer.shadowMap.enabled = false;
          material.needsUpdate = true;
        }
        frames = slow = 0;
      }
    }
    draw(dt);
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointerOn = true;
    pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / height) * 2 + 1);
  };
  const onStillScroll = () => draw(0);
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  window.addEventListener("resize", measure);
  if (still) window.addEventListener("scroll", onStillScroll, { passive: true });
  else {
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(frame);
  }
  measure();

  return {
    setLoad(v: number) { load = v; },
    release() { load = 1; released = true; },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onStillScroll);
      window.removeEventListener("pointermove", onPointer);
      geometry.dispose(); material.dispose(); mesh.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
