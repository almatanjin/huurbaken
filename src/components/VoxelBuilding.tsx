'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * A pixel (voxel) apartment building drawn with three.js.
 * The blocks fly in and assemble floor by floor, windows light up one by one,
 * and the building turns slowly with the scroll and the mouse.
 * Without WebGL, or with reduced motion, it renders the finished building once (or nothing).
 */
const W = 9, D = 5, H = 12;
const COLORS = {
  wall: new THREE.Color('#ECE7DE'),
  wallShade: new THREE.Color('#D9D2C5'),
  glass: new THREE.Color('#2E3946'),
  lit: new THREE.Color('#EB6A2C'),
  litWarm: new THREE.Color('#F3A15C'),
  roof: new THREE.Color('#1D1D1F'),
  door: new THREE.Color('#EB6A2C'),
  base: new THREE.Color('#BFC9C2')
};

type Cell = { x: number; y: number; z: number; kind: 'wall' | 'window' | 'roof' | 'door' | 'base'; seed: number };

function buildCells(): Cell[] {
  const cells: Cell[] = [];
  const rnd = mulberry(7);
  for (let x = -1; x <= W; x++) for (let z = -1; z <= D; z++) cells.push({ x, y: -1, z, kind: 'base', seed: rnd() });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const shell = x === 0 || x === W - 1 || z === 0 || z === D - 1;
        if (!shell) continue;
        const front = z === D - 1, side = x === W - 1;
        let kind: Cell['kind'] = 'wall';
        if (y === 0 && front && (x === 4)) kind = 'door';
        else if (y > 0 && ((front && x % 2 === 1) || (side && z % 2 === 1 && z < D - 1))) kind = 'window';
        cells.push({ x, y, z, kind, seed: rnd() });
      }
    }
  }
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) cells.push({ x, y: H, z, kind: 'roof', seed: rnd() });
  for (let x = 2; x < 5; x++) for (let z = 1; z < 3; z++) cells.push({ x, y: H + 1, z, kind: 'roof', seed: rnd() });
  return cells;
}

function mulberry(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function VoxelBuilding() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return; // no WebGL: the sky gradient stays on its own
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.set(22, 18, 22);
    camera.lookAt(0, 5.5, 0);

    scene.add(new THREE.HemisphereLight('#ffffff', '#c9d6e6', 1.25));
    const sun = new THREE.DirectionalLight('#fff6ea', 1.6);
    sun.position.set(12, 24, 8);
    scene.add(sun);

    const group = new THREE.Group();
    scene.add(group);

    const cells = buildCells();
    const geo = new THREE.BoxGeometry(0.94, 0.94, 0.94);
    const mat = new THREE.MeshLambertMaterial();
    const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);

    const offset = new THREE.Vector3(-(W - 1) / 2, 0, -(D - 1) / 2);
    const targets = cells.map((c) => new THREE.Vector3(c.x, c.y, c.z).add(offset));
    const starts = cells.map((c, i) => targets[i].clone().add(new THREE.Vector3((c.seed - 0.5) * 18, 10 + c.seed * 14, ((c.seed * 7) % 1 - 0.5) * 18)));
    const windows: number[] = [];
    const lit = new Set<number>();
    cells.forEach((c, i) => {
      if (c.kind === 'window') { windows.push(i); if (c.seed > 0.55) lit.add(i); }
      mesh.setColorAt(i, colorOf(c, lit.has(i)));
    });
    function colorOf(c: Cell, on: boolean) {
      if (c.kind === 'window') return on ? (c.seed > 0.8 ? COLORS.litWarm : COLORS.lit) : COLORS.glass;
      if (c.kind === 'roof') return COLORS.roof;
      if (c.kind === 'door') return COLORS.door;
      if (c.kind === 'base') return COLORS.base;
      return (c.x + c.y + c.z) % 2 ? COLORS.wall : COLORS.wallShade;
    }

    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let progress = reduce ? 1 : 0;
    function layout() {
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const local = Math.min(1, Math.max(0, (progress * 1.7 - ((c.y + 1) / (H + 2)) * 0.7 - c.seed * 0.25) / 0.6));
        const k = ease(local);
        p.lerpVectors(starts[i], targets[i], k);
        s.setScalar(0.15 + 0.85 * k);
        m4.compose(p, q, s);
        mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    function resize() {
      const w = host!.clientWidth, h = host!.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      const view = w < 640 ? 13 : 11.5;
      camera.left = -view * aspect; camera.right = view * aspect; camera.top = view; camera.bottom = -view;
      camera.updateProjectionMatrix();
      group.position.set(w < 640 ? 0 : view * aspect * 0.12, -3.6, 0);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    layout();

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(host);

    let mx = 0, raf = 0, last = performance.now(), flick = 0;
    const onMove = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; };
    window.addEventListener('pointermove', onMove, { passive: true });

    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (progress < 1) { progress = Math.min(1, (now - start) / 2600); layout(); }
      const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      const targetRot = -0.35 + Math.sin(now / 4000) * 0.08 + mx * 0.12 + scroll * 0.6;
      group.rotation.y += (targetRot - group.rotation.y) * Math.min(1, dt * 3);
      flick += dt;
      if (progress >= 1 && flick > 0.9) {
        flick = 0;
        const i = windows[Math.floor(Math.random() * windows.length)];
        const on = !lit.has(i);
        if (on) lit.add(i); else lit.delete(i);
        mesh.setColorAt(i, colorOf(cells[i], on));
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
    if (reduce) { group.rotation.y = -0.35; renderer.render(scene, camera); }
    else raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      ro.disconnect(); io.disconnect();
      geo.dispose(); mat.dispose(); mesh.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className="h-full w-full" aria-hidden />;
}
