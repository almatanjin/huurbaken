import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * The selling journey as an architect's drawing of one property in a line-drawn city.
 * Scrolling slowly circles the camera around the building, and each step adds a layer to it:
 *   1 Valuation   – a survey plane scans the building and dimension lines draw in
 *   2 Fixed offer – floor lines and the plot boundary are set out
 *   3 Notary      – orange outlines rise up the building as ownership passes
 *   4 Payment     – the plot fills in and the rest of the city steps back
 * Progress (0..1) comes from the page's ScrollTrigger.
 */

/** Where (0..1) each of the four steps begins. The page uses the same values for the text and rail. */
export const MILESTONES = [0.06, 0.36, 0.64, 0.92];

const PAPER = new THREE.Color('#F7F6F2');
const INK = new THREE.Color('#1D1D1F');
const ORANGE = new THREE.Color('#EB6A2C');

// The property, centred on the origin.
const W = 2.8, D = 2.8, H = 4.6, FLOORS = 6;
const PLOT = 5.2;

export type JourneyScene = { setProgress: (p: number) => void; dispose: () => void };

const seg = (p: number, a: number, b: number) => THREE.MathUtils.clamp((p - a) / (b - a), 0, 1);
const ease = (x: number) => x * x * (3 - 2 * x);

export function createJourneyScene(canvas: HTMLCanvasElement, opts: { reduced: boolean }): JourneyScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(PAPER, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PAPER, 14, 40);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 70);

  // Ground: a fine dot grid.
  const dots: number[] = [];
  for (let x = -24; x <= 24; x += 0.8) for (let z = -24; z <= 24; z += 0.8) dots.push(x, 0, z);
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3));
  const dotMat = new THREE.PointsMaterial({ color: INK, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.34 });
  scene.add(new THREE.Points(dotGeo, dotMat));

  // The city: blocks on a loose grid, with streets and the plot kept clear.
  const rnd = mulberry(7);
  const boxes: THREE.BufferGeometry[] = [];
  for (let gx = -22; gx <= 22; gx += 2.4) {
    for (let gz = -22; gz <= 22; gz += 2.4) {
      const x = gx + (rnd() - 0.5) * 0.5, z = gz + (rnd() - 0.5) * 0.5;
      const street = Math.abs(x - 4.6) < 1.1 || Math.abs(z + 4.4) < 1.1;
      if (Math.max(Math.abs(x), Math.abs(z)) < PLOT / 2 + 1.4 || street || rnd() < 0.1) continue;
      const w = 1.2 + rnd() * 0.6, d = 1.2 + rnd() * 0.6;
      const h = 0.5 + rnd() ** 2 * 2.6;
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(x, h / 2, z);
      boxes.push(g);
    }
  }
  const blockGeo = mergeGeometries(boxes);
  boxes.forEach((g) => g.dispose());
  // Paper-coloured faces hide the lines behind them; the outlines carry the drawing.
  const faceMat = new THREE.MeshBasicMaterial({ color: PAPER, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 });
  const cityMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.6 });
  scene.add(new THREE.Mesh(blockGeo, faceMat));
  scene.add(new THREE.LineSegments(new THREE.EdgesGeometry(blockGeo), cityMat));

  // The property: a main volume with a set-back top floor.
  const body = new THREE.BoxGeometry(W, H, D).translate(0, H / 2, 0);
  const top = new THREE.BoxGeometry(W * 0.56, 0.7, D * 0.56).translate(0, H + 0.35, 0);
  const propGeo = mergeGeometries([body, top]);
  body.dispose(); top.dispose();
  const propFaceMat = faceMat.clone();
  scene.add(new THREE.Mesh(propGeo, propFaceMat));
  const propEdges = new THREE.EdgesGeometry(propGeo);
  const propMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.9 });
  scene.add(new THREE.LineSegments(propEdges, propMat));
  const TOTAL_H = H + 0.7;

  // 1 · Valuation: a survey plane that passes up the building…
  const pad = 0.35;
  const scanMat = new THREE.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0 });
  const scan = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-W / 2 - pad, 0, -D / 2 - pad), new THREE.Vector3(W / 2 + pad, 0, -D / 2 - pad),
    new THREE.Vector3(W / 2 + pad, 0, D / 2 + pad), new THREE.Vector3(-W / 2 - pad, 0, D / 2 + pad)
  ]), scanMat);
  const scanFillMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const scanFill = new THREE.Mesh(new THREE.PlaneGeometry(W + pad * 2, D + pad * 2).rotateX(-Math.PI / 2), scanFillMat);
  scene.add(scan, scanFill);

  // …and dimension lines (height and width, with end ticks) that draw in beside it.
  const o = 0.9, tk = 0.18, dim: number[] = [];
  const line = (a: number[], b: number[]) => dim.push(...a, ...b);
  const hx = W / 2 + o, hz = D / 2;
  line([hx - tk, 0, hz], [hx + tk, 0, hz]);
  line([hx, 0, hz], [hx, H, hz]);
  line([hx - tk, H, hz], [hx + tk, H, hz]);
  const wz = D / 2 + o;
  line([-W / 2, 0, wz - tk], [-W / 2, 0, wz + tk]);
  line([-W / 2, 0, wz], [W / 2, 0, wz]);
  line([W / 2, 0, wz - tk], [W / 2, 0, wz + tk]);
  const dimGeo = new THREE.BufferGeometry();
  dimGeo.setAttribute('position', new THREE.Float32BufferAttribute(dim, 3));
  const dimMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.7 });
  scene.add(new THREE.LineSegments(dimGeo, dimMat));
  const dimCount = dim.length / 3;

  // 2 · Fixed offer: floor lines around the facade, set out from the ground up…
  const floors: number[] = [];
  const e = 0.004;
  for (let f = 1; f < FLOORS; f++) {
    const y = (H / FLOORS) * f;
    const c = [[-W / 2 - e, -D / 2 - e], [W / 2 + e, -D / 2 - e], [W / 2 + e, D / 2 + e], [-W / 2 - e, D / 2 + e]];
    for (let i = 0; i < 4; i++) floors.push(c[i][0], y, c[i][1], c[(i + 1) % 4][0], y, c[(i + 1) % 4][1]);
  }
  const floorGeo = new THREE.BufferGeometry();
  floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(floors, 3));
  const floorMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 });
  scene.add(new THREE.LineSegments(floorGeo, floorMat));
  const floorCount = floors.length / 3;

  // …and the plot boundary: a fine flat frame on the ground that settles into place.
  const P = PLOT / 2;
  const frameShape = new THREE.Shape([[-P, -P], [P, -P], [P, P], [-P, P]].map(([x, y]) => new THREE.Vector2(x, y)));
  const T = 0.07;
  frameShape.holes.push(new THREE.Path([[-P + T, -P + T], [-P + T, P - T], [P - T, P - T], [P - T, -P + T]].map(([x, y]) => new THREE.Vector2(x, y))));
  const frameGeo = new THREE.ShapeGeometry(frameShape).rotateX(-Math.PI / 2);
  const frameMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const plotFrame = new THREE.Mesh(frameGeo, frameMat);
  plotFrame.position.y = 0.012;
  scene.add(plotFrame);
  // Corner pegs of the plot.
  const pegMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0 });
  const pegs = [[-P, -P], [P, -P], [P, P], [-P, P]].map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 12), pegMat);
    m.position.set(x, 0.18, z);
    scene.add(m);
    return m;
  });

  // 3 · Notary: orange outlines rise up the building (the same edges, scaled up from the ground).
  const riseMat = new THREE.LineBasicMaterial({ color: ORANGE });
  const rise = new THREE.LineSegments(propEdges.clone(), riseMat);
  rise.scale.set(1.004, 0.0001, 1.004);
  scene.add(rise);
  // The line where the outline is rising, so the movement reads clearly.
  const riseRing = new THREE.LineLoop(scan.geometry.clone().scale((W + 0.02) / (W + pad * 2), 1, (D + 0.02) / (D + pad * 2)), riseMat);
  scene.add(riseRing);

  // 4 · Payment: the plot fills in and a single ripple goes out across the ground.
  const plotMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, depthWrite: false });
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(PLOT, PLOT).rotateX(-Math.PI / 2), plotMat);
  plot.position.y = 0.006;
  scene.add(plot);
  const rippleMat = frameMat.clone();
  const ripple = new THREE.Mesh(frameGeo.clone(), rippleMat);
  ripple.position.y = 0.01;
  scene.add(ripple);

  // Camera: a slow, scroll-driven orbit around the property, closing in a little at each step.
  let target = 0, current = 0, raf = 0, visible = true, lastT = performance.now();
  const look = new THREE.Vector3();
  const place = (p: number) => {
    const k = ease(p);
    // Always a three-quarter view (never head-on), sweeping about 55° round the building.
    const a = THREE.MathUtils.lerp(0.3, 1.25, k);
    const r = THREE.MathUtils.lerp(21, 16, k);
    const y = THREE.MathUtils.lerp(13, 9.5, k);
    camera.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    look.set(0, THREE.MathUtils.lerp(1.4, 2.2, k), 0);
    camera.lookAt(look);
  };

  const draw = (now: number) => {
    // The first frame's timestamp can be older than lastT: never let dt go negative.
    const dt = THREE.MathUtils.clamp((now - lastT) / 1000, 0, 0.05);
    lastT = now;
    current = THREE.MathUtils.clamp(current + (target - current) * (opts.reduced ? 1 : Math.min(dt * 5, 1)), 0, 1);
    const p = current;
    place(p);

    // 1 · Valuation
    const s1 = seg(p, 0.02, 0.32);
    const sy = ease(s1) * TOTAL_H;
    const scanOn = Math.sin(Math.PI * s1);
    scan.position.y = scanFill.position.y = sy;
    scanMat.opacity = scanOn * 0.95;
    scanFillMat.opacity = scanOn * 0.1;
    dimGeo.setDrawRange(0, Math.floor(seg(p, 0.06, 0.3) * dimCount / 2) * 2);

    // 2 · Fixed offer
    const s2 = seg(p, 0.34, 0.6);
    floorGeo.setDrawRange(0, Math.floor(s2 * floorCount / 2) * 2);
    const sf = ease(seg(p, 0.4, 0.56));
    frameMat.opacity = sf * 0.9;
    const fs = 1.25 - 0.25 * sf;
    plotFrame.scale.set(fs, 1, fs);
    pegMat.opacity = seg(p, 0.52, 0.6);
    pegs.forEach((m) => m.scale.setScalar(0.3 + 0.7 * pegMat.opacity));

    // 3 · Notary
    const s3 = ease(seg(p, 0.62, 0.88));
    rise.scale.y = Math.max(s3, 0.0001);
    rise.visible = s3 > 0;
    riseRing.position.y = Math.min(s3 * TOTAL_H, H);
    riseRing.visible = s3 > 0 && s3 < 1;
    propFaceMat.color.copy(PAPER).lerp(ORANGE, s3 * 0.06);
    floorMat.color.copy(INK).lerp(ORANGE, s3);
    dimMat.opacity = 0.7 * (1 - s3 * 0.6);

    // 4 · Payment
    const s4 = seg(p, 0.88, 1);
    plotMat.opacity = ease(s4) * 0.13;
    propFaceMat.color.lerp(ORANGE, s4 * 0.06);
    cityMat.opacity = 0.6 - s4 * 0.25;
    dotMat.opacity = 0.34 - s4 * 0.12;
    const rs = 1 + ease(s4) * 1.6;
    ripple.scale.set(rs, 1, rs);
    rippleMat.opacity = s4 > 0 && s4 < 1 ? (1 - s4) * 0.7 : 0;

    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    raf = 0;
    draw(now);
    if (visible && !opts.reduced && Math.abs(target - current) > 0.0002) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w / h < 0.8;
    camera.fov = narrow ? 62 : 36;
    // Keep the building clear of the text: to the right on wide screens, centred above the text on phones.
    if (narrow) camera.setViewOffset(w, h, 0, h * 0.02, w, h);
    else camera.setViewOffset(w, h, -w * 0.07, 0, w, h);
    camera.updateProjectionMatrix();
    kick();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); });
  io.observe(canvas);
  resize();

  return {
    setProgress(p) { target = THREE.MathUtils.clamp(p, 0, 1); kick(); },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      blockGeo.dispose(); propGeo.dispose();
      renderer.dispose();
    }
  };
}

function mulberry(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
