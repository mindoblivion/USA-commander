import { mulberry32 } from './cityTextures';

export const GRID = 7;
export const BLOCK = 26;
export const ROAD = 13;
export const BLOCK_STEP = BLOCK + ROAD; // 39
export const CITY_HALF = (GRID * BLOCK + (GRID + 1) * ROAD) / 2; // 143
export const BLOCK_TOP = 0.34;
export const TINT_COUNT = 3;

export const blockCenter = (i: number) => -CITY_HALF + ROAD + BLOCK / 2 + i * BLOCK_STEP;
export const roadCenter = (k: number) => -CITY_HALF + ROAD / 2 + k * BLOCK_STEP;

export type FacadeStyleId = 'glass' | 'office' | 'brick' | 'stone' | 'siding' | 'modern';

export interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: FacadeStyleId;
  tint: number;
  roof: 'flat' | 'gable';
  crown?: { w: number; d: number; h: number };
  acUnits: { x: number; z: number; w: number; d: number; h: number }[];
  waterTower?: boolean;
  antenna?: boolean;
}

export interface TreeSpec { x: number; z: number; scale: number; hue: number }
export interface LampSpec { x: number; z: number }
export interface CarSpec { x: number; z: number; rot: number; color: number }
export interface MovingCarSpec { axis: 'x' | 'z'; line: number; lane: number; dir: 1 | -1; speed: number; color: number }
export interface PedSpec {
  cx: number; cz: number; half: number;
  phase: number; speed: number; dir: 1 | -1;
  top: string; bottom: string; skin: string; height: number;
}
export interface BenchSpec { x: number; z: number; rot: number }
export interface BlockSpec { cx: number; cz: number; kind: 'downtown' | 'mid' | 'res' | 'park' }

export interface CityLayout {
  buildings: BuildingSpec[];
  trees: TreeSpec[];
  lamps: LampSpec[];
  parkedCars: CarSpec[];
  movingCars: MovingCarSpec[];
  peds: PedSpec[];
  benches: BenchSpec[];
  blocks: BlockSpec[];
  fountain: { x: number; z: number };
}

export interface TreeSpec { x: number; z: number; scale: number; hue: number }
export interface LampSpec { x: number; z: number }
export interface CarSpec { x: number; z: number; rot: number; color: number }
export interface MovingCarSpec { axis: 'x' | 'z'; line: number; lane: number; dir: 1 | -1; speed: number; color: number }
export interface PedSpec {
  cx: number;
  cz: number;
  half: number;
  phase: number;
  speed: number;
  dir: 1 | -1;
  top: string;
  bottom: string;
  skin: string;
  height: number;
}

const CAR_COLORS = [0x1f2f44, 0x8f2028, 0xd9d7d0, 0x233a55, 0x3c4a52, 0x6b7078, 0x2f5d4a, 0x7a3a2e, 0xb8a468];
const PED_TOPS = ['#2f4a63', '#7a3a44', '#3d5a44', '#4a4658', '#8a6a3a', '#2f5d5a', '#5a3a44', '#d9d4c8'];
const PED_BOTTOMS = ['#2b3038', '#3a3f46', '#3a3f4a', '#2c3038', '#5a4a3a'];
const PED_SKINS = ['#e8c8a8', '#c99a76', '#8f6647', '#6f4b32', '#e0b48f'];

function roofUnits(w: number, d: number, count: number, rng: () => number) {
  const units: BuildingSpec['acUnits'] = [];
  for (let k = 0; k < count; k++) {
    const uw = 1.5 + rng() * 1.1;
    const ud = 1.4 + rng() * 1.1;
    units.push({
      x: (rng() - 0.5) * Math.max(1, w - uw - 1.6),
      z: (rng() - 0.5) * (d - ud - 1.6),
      w: uw,
      d: ud,
      h: 0.7 + rng() * 0.7
    });
  }
  return units;
}

export function buildCityLayout(seed = 20261209): CityLayout {
  const rng = mulberry32(seed);
  const pick = <T,>(list: T[]): T => list[Math.floor(rng() * list.length)];
  const tint = () => Math.floor(rng() * TINT_COUNT);

  const buildings: BuildingSpec[] = [];
  const trees: TreeSpec[] = [];
  const lamps: LampSpec[] = [];
  const parkedCars: CarSpec[] = [];
  const movingCars: MovingCarSpec[] = [];
  const peds: PedSpec[] = [];
  const benches: BenchSpec[] = [];
  const blocks: BlockSpec[] = [];

  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const cx = blockCenter(i);
      const cz = blockCenter(j);
      const ring = Math.max(Math.abs(i - 3), Math.abs(j - 3));
      const isPark = i === 1 && j === 5;
      const kind: BlockSpec['kind'] = isPark ? 'park' : ring === 0 ? 'downtown' : ring === 1 ? 'mid' : 'res';
      blocks.push({ cx, cz, kind });

      if (isPark) {
        for (let k = 0; k < 16; k++) {
          const angle = (k / 16) * Math.PI * 2;
          const radius = 4 + rng() * 7.2;
          trees.push({ x: cx + Math.cos(angle) * radius, z: cz + Math.sin(angle) * radius, scale: 0.9 + rng() * 0.7, hue: rng() });
        }
        for (let k = 0; k < 6; k++) {
          const angle = (k / 6) * Math.PI * 2 + 0.4;
          benches.push({ x: cx + Math.cos(angle) * 6.8, z: cz + Math.sin(angle) * 6.8, rot: -angle + Math.PI / 2 });
        }
        lamps.push({ x: cx - 11, z: cz - 11 });
        lamps.push({ x: cx + 11, z: cz + 11 });
        continue;
      }

      // Two street lamps per block, on opposite corners of the sidewalk.
      lamps.push({ x: cx - 11.2, z: cz - 11.2 });
      lamps.push({ x: cx + 11.2, z: cz + 11.2 });

      if (ring === 0) {
        const w = 18 + rng() * 1.6;
        const d = 18 + rng() * 1.6;
        const h = 78 + rng() * 30;
        buildings.push({
          x: cx, z: cz, w, d, h,
          style: rng() < 0.62 ? 'glass' : 'office',
          tint: Math.floor(rng() * TINT_COUNT),
          roof: 'flat',
          crown: rng() < 0.6 ? { w: w * 0.62, d: d * 0.62, h: 8 + rng() * 12 } : undefined,
          acUnits: roofUnits(w, d, 3, rng),
          antenna: true
        });
      } else if (ring === 1) {
        const horizontal = rng() < 0.5;
        for (let k = 0; k < 2; k++) {
          const off = (k === 0 ? -1 : 1) * 6.4;
          const w = 10 + rng() * 1.6;
          const d = 10 + rng() * 1.6;
          const h = 38 + rng() * 34;
          const styleRoll = rng();
          buildings.push({
            x: cx + (horizontal ? off : 0),
            z: cz + (horizontal ? 0 : off),
            w, d, h,
            style: styleRoll < 0.42 ? 'glass' : styleRoll < 0.75 ? 'office' : 'modern',
            tint: Math.floor(rng() * TINT_COUNT),
            roof: 'flat',
            crown: h > 56 && rng() < 0.5 ? { w: w * 0.66, d: d * 0.66, h: 5 + rng() * 8 } : undefined,
            acUnits: roofUnits(w, d, 2, rng),
            antenna: rng() < 0.25
          });
          if (rng() < 0.3) {
            trees.push({
              x: cx + (horizontal ? off : 10.4),
              z: cz + (horizontal ? 10.4 : off),
              scale: 0.72 + rng() * 0.4,
              hue: rng()
            });
          }
        }
      } else if (ring === 2) {
        for (let a = 0; a < 2; a++) {
          for (let b = 0; b < 2; b++) {
            const lot = BLOCK / 2;
            const lx = cx + (a - 0.5) * lot;
            const lz = cz + (b - 0.5) * lot;
            const w = 8.6 + rng() * 1.8;
            const d = 8.6 + rng() * 1.8;
            const h = 13 + rng() * 13;
            const roll = rng();
            buildings.push({
              x: lx, z: lz, w, d, h,
              style: roll < 0.38 ? 'office' : roll < 0.62 ? 'stone' : roll < 0.82 ? 'modern' : 'brick',
              tint: Math.floor(rng() * TINT_COUNT),
              roof: 'flat',
              acUnits: roofUnits(w, d, 1, rng)
            });
            if (rng() < 0.3) trees.push({ x: lx + 4.4, z: lz + 4.4, scale: 0.7 + rng() * 0.4, hue: rng() });
          }
        }
      } else {
        for (let a = 0; a < 2; a++) {
          for (let b = 0; b < 2; b++) {
            const lot = BLOCK / 2;
            const lx = cx + (a - 0.5) * lot;
            const lz = cz + (b - 0.5) * lot;
            const w = 7.4 + rng() * 1.6;
            const d = 7.4 + rng() * 1.6;
            const h = 6 + rng() * 3.6;
            const roll = rng();
            buildings.push({
              x: lx, z: lz, w, d, h,
              style: roll < 0.55 ? 'siding' : roll < 0.8 ? 'brick' : 'stone',
              tint: Math.floor(rng() * TINT_COUNT),
              roof: 'gable',
              acUnits: [],
              waterTower: rng() < 0.18
            });
            if (rng() < 0.5) {
              trees.push({
                x: lx + (rng() < 0.5 ? -1 : 1) * (w / 2 + 1.5),
                z: lz + (rng() - 0.5) * (lot - 4),
                scale: 0.75 + rng() * 0.45,
                hue: rng()
              });
            }
          }
        }
      } else if (ring === 2) {
        for (let a = 0; a < 2; a++) {
          for (let b = 0; b < 2; b++) {
            const lot = BLOCK / 2;
            const lx = cx + (a - 0.5) * lot;
            const lz = cz + (b - 0.5) * lot;
            const w = 8.6 + rng() * 1.8;
            const d = 8.6 + rng() * 1.8;
            const h = 13 + rng() * 13;
            const roll = rng();
            buildings.push({
              x: lx, z: lz, w, d, h,
              style: roll < 0.38 ? 'office' : roll < 0.62 ? 'stone' : roll < 0.82 ? 'modern' : 'brick',
              tint: Math.floor(rng() * TINT_COUNT),
              roof: 'flat',
              acUnits: makeUnits(w, d, 1 + Math.floor(rng() * 2), rng)
            });
            if (rng() < 0.3) trees.push({ x: lx + 4.4, z: lz + 4.4, scale: 0.7 + rng() * 0.4, hue: rng() });
          }
        }
      }

      if (ring >= 1 && peds.length < 16) {
        peds.push({
          cx, cz, half: BLOCK / 2 - 1.3,
          phase: rng() * 1000,
          speed: 0.9 + rng() * 0.7,
          dir: rng() < 0.5 ? 1 : -1,
          top: PED_TOPS[Math.floor(rng() * PED_TOPS.length)],
          bottom: PED_BOTTOMS[Math.floor(rng() * PED_BOTTOMS.length)],
          skin: PED_SKINS[Math.floor(rng() * PED_SKINS.length)],
          height: 0.94 + rng() * 0.14
        });
      }
    }
  }

  // Parked cars along the curbs.
  for (let k = 0; k < 30; k++) {
    const vertical = rng() < 0.5;
    const line = Math.floor(rng() * (GRID + 1));
    const along = (rng() - 0.5) * (CITY_HALF * 1.85);
    const side = rng() < 0.5 ? -1 : 1;
    const offset = line === 0 || line === GRID ? 4.4 : 5.2;
    parkedCars.push({
      x: vertical ? roadCenter(line) + side * offset : along,
      z: vertical ? along : roadCenter(line) + side * offset,
      rot: vertical ? 0 : Math.PI / 2,
      color: pick(CAR_COLORS, rng)
    });
  }

  // A few cars driving the grid, wrapping at the city limits.
  for (let k = 0; k < 8; k++) {
    movingCars.push({
      axis: rng() < 0.5 ? 'x' : 'z',
      line: Math.floor(rng() * (GRID + 1)),
      lane: rng() < 0.5 ? -2.6 : 2.6,
      dir: rng() < 0.5 ? 1 : -1,
      speed: 7 + rng() * 6,
      color: pick(CAR_COLORS, rng)
    });
  }

  return {
    buildings,
    trees,
    lamps,
    parkedCars,
    movingCars,
    peds,
    benches,
    blocks,
    fountain: { x: blockCenter(1), z: blockCenter(5) }
  };
}

function roofUnits(w: number, d: number, count: number, rng: () => number) {
  const units: { x: number; z: number; w: number; d: number; h: number }[] = [];
  for (let k = 0; k < count; k++) {
    const uw = 1.5 + rng() * 1.1;
    const ud = 1.4 + rng() * 1.1;
    units.push({
      x: (rng() - 0.5) * Math.max(0.5, w - uw - 1.8),
      z: (rng() - 0.5) * Math.max(0.5, d - ud - 1.8),
      w: uw,
      d: ud,
      h: 0.7 + rng() * 0.7
    });
  }
  return units;
}
