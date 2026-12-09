import * as THREE from 'three';

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') as CanvasRenderingContext2D };
}

function toTexture(canvas: HTMLCanvasElement, srgb = true) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Dark asphalt with aggregate speckle, tar patches and hairline cracks. */
export function makeAsphaltTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512);
  const rng = mulberry32(9127);
  ctx.fillStyle = '#3b3e44';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 12000; i++) {
    const v = 40 + Math.floor(rng() * 52);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},${0.12 + rng() * 0.3})`;
    ctx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 2.2, 1 + rng() * 2.2);
  }

  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 18 + rng() * 46, 12 + rng() * 30, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(28,30,34,${0.25 + rng() * 0.25})`;
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(22,24,27,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    let x = rng() * 512;
    let y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rng() - 0.5) * 40;
      y += (rng() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const texture = toTexture(canvas);
  texture.repeat.set(30, 30);
  return texture;
}

/** Pale sidewalk concrete with expansion joints. */
export function makeConcreteTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512);
  const rng = mulberry32(4471);
  ctx.fillStyle = '#b9b4aa';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8000; i++) {
    const v = 150 + Math.floor(rng() * 70);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 9},${0.1 + rng() * 0.25})`;
    ctx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 2, 1 + rng() * 2);
  }

  ctx.strokeStyle = 'rgba(104,98,89,0.55)';
  ctx.lineWidth = 2.5;
  for (let k = 0; k <= 4; k++) {
    const p = (k / 4) * 512;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, k * 128); ctx.lineTo(512, k * 128); ctx.stroke();
  }
  return toTexture(canvas);
}

/** Patchy park grass. */
export function makeGrassTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512);
  const rng = mulberry32(3391);
  ctx.fillStyle = '#5f7444';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const v = 60 + Math.floor(rng() * 60);
    ctx.fillStyle = `rgba(${v - 16},${v + 30},${v - 24},${0.12 + rng() * 0.3})`;
    ctx.fillRect(rng() * 512, rng() * 512, 1.4, 2.2);
  }
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 20 + rng() * 44, 14 + rng() * 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(74,104,54,${0.14 + rng() * 0.16})`;
    ctx.fill();
  }
  const texture = toTexture(canvas);
  texture.repeat.set(6, 6);
  return texture;
}

/** Soft radial glow for street lamps at night. */
export function makeGlowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128);
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,236,190,1)');
  gradient.addColorStop(0.25, 'rgba(255,214,140,0.5)');
  gradient.addColorStop(0.6, 'rgba(255,190,110,0.13)');
  gradient.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Dark tar roof membrane. */
export function makeRoofTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256);
  const rng = mulberry32(2211);
  ctx.fillStyle = '#4c4d4c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const v = 48 + Math.floor(rng() * 42);
    ctx.fillStyle = `rgba(${v},${v},${v - 2},${0.2 + rng() * 0.3})`;
    ctx.fillRect(rng() * 256, rng() * 256, 1.5, 1.5);
  }
  return toTexture(canvas);
}

/** Slate shingles for pitched residential roofs. */
export function makeShingleTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256);
  const rng = mulberry32(8813);
  ctx.fillStyle = '#4a4f57';
  ctx.fillRect(0, 0, 256, 256);
  const rowH = 26;
  const tileW = 38;
  for (let row = 0; row < Math.ceil(256 / rowH); row++) {
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let x = -tileW; x < 256 + tileW; x += tileW) {
      const v = 60 + Math.floor(rng() * 24);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect(x + offset + 1, row * 16 + 1, tileW - 2, rowH - 2);
    }
  }
  return toTexture(canvas);
}

export interface FacadeStyleSpec {
  id: string;
  wall: string;
  wallShade: string;
  frame: string;
  glassTop: string;
  glassBottom: string;
  litColor: string;
  litChance: number;
  cellW: number;
  cellH: number;
  pattern: 'glass' | 'band' | 'brick' | 'stone' | 'siding';
}

export const FACADE_STYLES: Record<string, FacadeStyleSpec> = {
  glass: {
    id: 'glass', wall: '#26333f', wallShade: '#1d2833', frame: '#7f93a6',
    glassTop: '#a9c7de', glassBottom: '#2f4a60', litColor: '#cfe4ff', litChance: 0.34,
    cellW: 3.2, cellH: 3.8, pattern: 'glass'
  },
  office: {
    id: 'office', wall: '#b8b3a8', wallShade: '#9d9789', frame: '#6b6b66',
    glassTop: '#8fa8b8', glassBottom: '#31414e', litColor: '#ffe3b4', litChance: 0.3,
    cellW: 3.6, cellH: 3.5, pattern: 'band'
  },
  brick: {
    id: 'brick', wall: '#9a5647', wallShade: '#7f4437', frame: '#efe8dc',
    glassTop: '#8fa2ad', glassBottom: '#2c3a44', litColor: '#ffd9a1', litChance: 0.3,
    cellW: 3.1, cellH: 3.2, pattern: 'brick'
  },
  stone: {
    id: 'stone', wall: '#b3a99a', wallShade: '#958b7d', frame: '#f0ece2',
    glassTop: '#93a5b1', glassBottom: '#2d3a43', litColor: '#ffe0ad', litChance: 0.28,
    cellW: 3.2, cellH: 3.3, pattern: 'stone'
  },
  siding: {
    id: 'siding', wall: '#c6bda9', wallShade: '#a89c86', frame: '#f6f2e8',
    glassTop: '#93a7b3', glassBottom: '#2e3c46', litColor: '#ffdda6', litChance: 0.32,
    cellW: 3.0, cellH: 3.1, pattern: 'siding'
  },
  modern: {
    id: 'modern', wall: '#d6d2c9', wallShade: '#bab5aa', frame: '#5d6268',
    glassTop: '#9db6c6', glassBottom: '#33454f', litColor: '#eaf2ff', litChance: 0.32,
    cellW: 3.4, cellH: 3.6, pattern: 'band'
  }
};

/**
 * Builds a tileable 4x4 window grid facade and a matching emissive map, so
 * windows can light up on their own at night. Both maps share one UV layout.
 */
export function makeFacadeTexture(style: FacadeStyleSpec): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const { canvas, ctx } = makeCanvas(512);
  const rng = mulberry32(style.id.length * 1013 + 31);
  const eCanvas = document.createElement('canvas');
  eCanvas.width = 512;
  eCanvas.height = 512;
  const ectx = eCanvas.getContext('2d') as CanvasRenderingContext2D;
  ectx.fillStyle = '#000';
  ectx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = style.wall;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = style.wallShade;
  ctx.globalAlpha = 0.28;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalAlpha = 1;

  if (style.pattern === 'brick') {
    for (let y = 0; y < 512; y += 11) {
      for (let x = y % 22 === 0 ? 0 : -14; x < 512; x += 28) {
        ctx.fillStyle = `rgba(255,235,220,${0.03 + rng() * 0.05})`;
        ctx.fillRect(x + 1, y + 1, 26, 9);
      }
      ctx.fillStyle = 'rgba(55,32,26,0.35)';
      ctx.fillRect(0, y, 512, 1.5);
    }
  } else if (style.pattern === 'siding') {
    for (let y = 0; y < 512; y += 15) {
      ctx.fillStyle = 'rgba(40,36,30,0.22)';
      ctx.fillRect(0, y, 512, 2);
      ctx.fillStyle = 'rgba(255,255,250,0.07)';
      ctx.fillRect(0, y + 2, 512, 2);
    }
  } else if (style.pattern === 'stone') {
    for (let row = 0; row < 8; row++) {
      const y = row * 64;
      ctx.fillStyle = 'rgba(70,62,52,0.26)';
      ctx.fillRect(0, y, 512, 2);
      for (let x = 0; x < 512; x += 76) {
        ctx.fillStyle = 'rgba(255,252,244,0.05)';
        ctx.fillRect(x + 2, y + 3, 72, 58);
      }
    }
  } else {
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = `rgba(255,255,255,${0.015 + rng() * 0.02})`;
      ctx.fillRect(0, y, 512, 3);
    }
  }

  const cell = 512 / 4;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      let w: number;
      let h: number;
      let x: number;
      let y: number;
      if (style.pattern === 'glass') {
        w = cell - 12;
        h = cell - 22;
        x = col * cell + 6;
        y = row * cell + 10;
      } else if (style.pattern === 'band') {
        w = cell * 0.86;
        h = cell * 0.36;
        x = col * cell + (cell - w) / 2;
        y = row * cell + cell * 0.3;
      } else {
        w = cell * 0.42;
        h = cell * 0.5;
        x = col * cell + (cell - w) / 2;
        y = row * cell + cell * 0.24;
      }

      ctx.fillStyle = style.frame;
      ctx.fillRect(x - 4, y - 4, w + 8, h + 8);

      const gradient = ctx.createLinearGradient(x, y, x, y + h);
      gradient.addColorStop(0, style.glassTop);
      gradient.addColorStop(0.55, style.glassBottom);
      gradient.addColorStop(1, style.glassBottom);
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.moveTo(x - 10, y + h);
      ctx.lineTo(x + w * 0.55, y);
      ctx.lineTo(x + w * 0.8, y);
      ctx.lineTo(x + w * 0.15, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Sill
      ctx.fillStyle = 'rgba(40,36,30,0.25)';
      ctx.fillRect(x - 4, y + h + 4, w + 8, 3);

      if (rng() < style.litChance) {
        ectx.globalAlpha = 0.6 + rng() * 0.4;
        ectx.fillStyle = style.litColor;
        ectx.fillRect(x, y, w, h);
        ectx.globalAlpha = 1;
        ectx.fillStyle = 'rgba(0,0,0,0.32)';
        ectx.fillRect(x, y, w * (0.15 + rng() * 0.4), h);
      }
    }
  }

  const map = toTexture(canvas);
  const emissive = toTexture(eCanvas);
  return { map, emissive };
}
