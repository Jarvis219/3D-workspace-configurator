import * as THREE from 'three';

/**
 * Procedural textures generated on a canvas — no external assets needed.
 * Each texture is built once and reused (module-level cache).
 */

type TextureKind = 'wood' | 'wood_dark' | 'wood_light' | 'fabric' | 'leather' | 'brushed_metal' | 'noise';

const cache = new Map<TextureKind, THREE.Texture>();

const SIZE = 512;

function makeCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finishTexture(canvas: HTMLCanvasElement, repeat = 1): THREE.Texture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---------- Pseudo-random ----------
function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

// ---------- Wood ----------
function buildWood(baseHex: string, accentHex: string): THREE.Texture {
  const { canvas, ctx } = makeCanvas();
  // base fill
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // long horizontal grain bands
  const rand = rng(42);
  for (let y = 0; y < SIZE; y += 1) {
    const wave = Math.sin(y * 0.02 + rand() * 0.5) * 6 + Math.sin(y * 0.07) * 2;
    const intensity = 0.04 + rand() * 0.08;
    ctx.fillStyle = `rgba(0,0,0,${intensity})`;
    ctx.fillRect(0, y + wave, SIZE, 1);
  }

  // darker streaks
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i += 1) {
    const y = rand() * SIZE;
    const amp = 4 + rand() * 10;
    const alpha = 0.08 + rand() * 0.15;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let x = 0; x < SIZE; x += 4) {
      const yy = y + Math.sin(x * 0.02 + i) * amp;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // knots
  for (let i = 0; i < 3; i += 1) {
    const cx = rand() * SIZE;
    const cy = rand() * SIZE;
    const r = 8 + rand() * 20;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    grad.addColorStop(0, 'rgba(0,0,0,0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // fine noise grain
  const img = ctx.getImageData(0, 0, SIZE, SIZE);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 12;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  return finishTexture(canvas, 1);
}

// ---------- Fabric ----------
function buildFabric(): THREE.Texture {
  const { canvas, ctx } = makeCanvas();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // weave pattern
  const step = 4;
  for (let y = 0; y < SIZE; y += step) {
    for (let x = 0; x < SIZE; x += step) {
      const dark = ((x / step + y / step) | 0) % 2 === 0;
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(x, y, step, step);
    }
  }

  // noise overlay
  const img = ctx.getImageData(0, 0, SIZE, SIZE);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 30;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  return finishTexture(canvas, 4);
}

// ---------- Leather ----------
function buildLeather(): THREE.Texture {
  const { canvas, ctx } = makeCanvas();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // veronoi-like cells
  const rand = rng(7);
  const points: [number, number][] = [];
  for (let i = 0; i < 80; i += 1) points.push([rand() * SIZE, rand() * SIZE]);

  const img = ctx.getImageData(0, 0, SIZE, SIZE);
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      let min = Infinity;
      for (const [px, py] of points) {
        const dx = x - px;
        const dy = y - py;
        const d = dx * dx + dy * dy;
        if (d < min) min = d;
      }
      const v = Math.min(1, Math.sqrt(min) / 30);
      const tone = 220 - v * 40 + (Math.random() - 0.5) * 8;
      const i = (y * SIZE + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = tone;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finishTexture(canvas, 2);
}

// ---------- Brushed metal ----------
function buildBrushedMetal(): THREE.Texture {
  const { canvas, ctx } = makeCanvas();
  ctx.fillStyle = '#cccccc';
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let y = 0; y < SIZE; y += 1) {
    const v = (Math.random() - 0.5) * 40;
    ctx.fillStyle = `rgba(0,0,0,${Math.abs(v) / 255})`;
    ctx.fillRect(0, y, SIZE, 1);
  }
  return finishTexture(canvas, 1);
}

// ---------- Soft noise ----------
function buildNoise(): THREE.Texture {
  const { canvas, ctx } = makeCanvas();
  const img = ctx.createImageData(SIZE, SIZE);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + Math.random() * 55;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finishTexture(canvas, 4);
}

export function getTexture(kind: TextureKind): THREE.Texture {
  const hit = cache.get(kind);
  if (hit) return hit;
  let tex: THREE.Texture;
  switch (kind) {
    case 'wood':
      tex = buildWood('#a07042', '#5a3820');
      break;
    case 'wood_dark':
      tex = buildWood('#553420', '#2a1a10');
      break;
    case 'wood_light':
      tex = buildWood('#d4b890', '#9a7a52');
      break;
    case 'fabric':
      tex = buildFabric();
      break;
    case 'leather':
      tex = buildLeather();
      break;
    case 'brushed_metal':
      tex = buildBrushedMetal();
      break;
    case 'noise':
      tex = buildNoise();
      break;
  }
  cache.set(kind, tex);
  return tex;
}

export type { TextureKind };
