import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BLOCK,
  BLOCK_TOP,
  CITY_HALF,
  GRID,
  ROAD,
  buildCityLayout,
  blockCenter,
  roadCenter,
  type CityLayout,
  type MovingCarSpec
} from './cityLayout';
import {
  FACADE_STYLES,
  makeAsphaltTexture,
  makeConcreteTexture,
  makeFacadeTexture,
  makeGlowTexture,
  makeGrassTexture,
  makeRoofTexture,
  makeShingleTexture
} from './cityTextures';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  top: number;
}

interface PedInstance {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  cx: number;
  cz: number;
  half: number;
  t: number;
  speed: number;
  dir: 1 | -1;
  phase: number;
}

interface MovingCar {
  spec: MovingCarSpec;
  index: number;
  pos: number;
}

const TINT_COLORS = [0xffffff, 0xf2ebdf, 0xe4ebf0];

function makeGable(w: number, d: number, h: number): THREE.BufferGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const positions = [
    -hw, 0, hd, hw, 0, hd, 0, h, hd,
    hw, 0, -hd, -hw, 0, -hd, 0, h, -hd,
    -hw, 0, -hd, -hw, 0, hd, 0, h, hd,
    -hw, 0, -hd, 0, h, hd, 0, h, -hd,
    hw, 0, hd, hw, 0, -hd, 0, h, -hd,
    hw, 0, hd, 0, h, -hd, 0, h, hd,
  ];
  const uv: number[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    uv.push(positions[i] / 3, positions[i + 1] / 3 + positions[i + 2] / 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

function scaleFacadeUV(geo: THREE.BoxGeometry, w: number, h: number, d: number, cellW: number, cellH: number) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const texW = cellW * 4;
  const texH = cellH * 4;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    let u = uv.getX(i);
    let v = uv.getY(i);
    if (face === 0 || face === 1) {
      u *= d / texW;
      v *= h / texH;
    } else if (face === 2 || face === 3) {
      u *= w / 7;
      v *= d / 7;
    } else {
      u *= w / texW;
      v *= h / texH;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

function boxGeo(w: number, h: number, d: number, x: number, y: number, z: number) {
  const geo = new THREE.BoxGeometry(w, h, d);
  geo.translate(x, y, z);
  return geo;
}

/** Third-person city walker: procedural town, live traffic, day/night sky. */
export class CityWorld {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private raf = 0;
  private disposed = false;

  private layout: CityLayout = buildCityLayout();
  private rects: Rect[] = [];
  private circles: { x: number; z: number; r: number }[] = [];

  private sun = new THREE.DirectionalLight(0xfff2dd, 2.4);
  private hemi = new THREE.HemisphereLight(0xbcd6ef, 0x6b6357, 0.7);
  private ambient = new THREE.AmbientLight(0xffffff, 0.25);
  private skyMat!: THREE.ShaderMaterial;
  private stars!: THREE.Points;
  private lampGlow!: THREE.Points;
  private lampHeads!: THREE.InstancedMesh;
  private emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  private sunDir = new THREE.Vector3(0.4, 0.7, 0.3).normalize();
  private hour = 17.25;

  private player = new THREE.Group();
  private torso!: THREE.Object3D;
  private legL!: THREE.Object3D;
  private legR!: THREE.Object3D;
  private armL!: THREE.Object3D;
  private armR!: THREE.Object3D;
  private velocity = new THREE.Vector3();
  private walkPhase = 0;
  private vy = 0;
  private onGround = true;
  private facing = 0;

  private yaw = 0;
  private pitch = 0.3;
  private camDist = 7.4;
  private camTarget = new THREE.Vector3();
  private camPos = new THREE.Vector3();
  private dragging = false;
  private pointerStart = { x: 0, y: 0, moved: false };
  private keys = new Set<string>();
  private touchInput = { x: 0, y: 0 };
  private touchSprint = false;

  private peds: PedInstance[] = [];
  private movingCars: MovingCar[] = [];
  private carBodies!: THREE.InstancedMesh;
  private carCabins!: THREE.InstancedMesh;
  private carWheels!: THREE.InstancedMesh;

  private resizeObserver: ResizeObserver;
  private tmpMatrix = new THREE.Matrix4();
  private tmpLocal = new THREE.Matrix4();
  private tmpQuat = new THREE.Quaternion();
  private tmpVec = new THREE.Vector3();
  private one = new THREE.Vector3(1, 1, 1);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(58, 1, 0.3, 2200);
    this.camera.position.set(0, 6, 16);

    this.scene.fog = new THREE.Fog(0xcfe0ef, 80, 520);

    this.buildEnvironment();
    this.buildCity();
    this.buildPlayer();
    this.bindEvents();

    this.player.position.set(0, 0, roadCenter(4) + 2.5);
    this.camTarget.set(0, 1.5, this.player.position.z);
    this.camPos.set(0, 3.4, this.player.position.z + this.camDist);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.setTimeOfDay(17.25);
    this.animate();
  }

  // ---------------------------------------------------------------- environment

  private buildEnvironment() {
    const skyGeo = new THREE.SphereGeometry(1500, 32, 20);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#3f7fd6') },
        horizonColor: { value: new THREE.Color('#d3e4f3') },
        groundColor: { value: new THREE.Color('#5b5a55') },
        sunColor: { value: new THREE.Color('#fff4e0') },
        sunDirection: { value: this.sunDir.clone() }
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 groundColor;
        uniform vec3 sunColor;
        uniform vec3 sunDirection;
        varying vec3 vWorld;
        void main() {
          vec3 dir = normalize(vWorld);
          float h = clamp(dir.y, -1.0, 1.0);
          vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55));
          col = mix(col, groundColor, smoothstep(0.0, -0.16, h));
          float d = max(dot(dir, normalize(sunDirection)), 0.0);
          col += sunColor * pow(d, 700.0) * 3.0;
          col += sunColor * pow(d, 10.0) * 0.28;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 420;
    this.sun.shadow.camera.left = -85;
    this.sun.shadow.camera.right = 85;
    this.sun.shadow.camera.top = 85;
    this.sun.shadow.camera.bottom = -85;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.035;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    this.scene.add(this.hemi);
    this.scene.add(this.ambient);

    // Stars fade in at night.
    const starPos: number[] = [];
    for (let i = 0; i < 900; i++) {
      const a = Math.random() * Math.PI * 2;
      const y = Math.random() * 0.85 + 0.08;
      const r = Math.sqrt(1 - y * y);
      starPos.push(Math.cos(a) * r * 1300, y * 1300, Math.sin(a) * r * 1300);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdfe9ff,
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  // ------------------------------------------------------------------ the city

  private buildCity() {
    const grass = makeGrassTexture();
    const asphalt = makeAsphaltTexture();
    const concrete = makeConcreteTexture();
    const roofTex = makeRoofTexture();
    const shingle = makeShingleTexture();

    const outer = new THREE.Mesh(
      new THREE.PlaneGeometry(1600, 1600),
      new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95, color: 0x9aa487 })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.04;
    outer.receiveShadow = true;
    this.scene.add(outer);

    const roadPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(CITY_HALF * 2 + 26, CITY_HALF * 2 + 26),
      new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.88, metalness: 0.05, color: 0xdedede })
    );
    roadPlane.rotation.x = -Math.PI / 2;
    roadPlane.position.y = 0.01;
    roadPlane.receiveShadow = true;
    this.scene.add(roadPlane);

    // Sidewalk platforms for each block.
    const slabGeo = new THREE.BoxGeometry(BLOCK, BLOCK_TOP, BLOCK);
    const slabMat = new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.94 });
    const slabs = new THREE.InstancedMesh(slabGeo, slabMat, this.layout.blocks.length);
    this.layout.blocks.forEach((block, i) => {
      this.tmpMatrix.compose(
        new THREE.Vector3(block.cx, BLOCK_TOP / 2, block.cz),
        new THREE.Quaternion(),
        this.one
      );
      slabs.setMatrixAt(i, this.tmpMatrix);
    });
    slabs.instanceMatrix.needsUpdate = true;
    slabs.castShadow = false;
    slabs.receiveShadow = true;
    this.scene.add(slabs);

    // Grass yards for residential blocks and the park.
    const yardGeos: THREE.BufferGeometry[] = [];
    for (const block of this.layout.blocks) {
      if (block.kind === 'res' || block.kind === 'park') {
        const plane = new THREE.PlaneGeometry(BLOCK - 3.4, BLOCK - 3.4);
        plane.rotateX(-Math.PI / 2);
        plane.translate(block.cx, BLOCK_TOP + 0.012, block.cz);
        yardGeos.push(plane);
      }
    }
    if (yardGeos.length) {
      const yards = new THREE.Mesh(
        mergeGeometries(yardGeos, false)!,
        new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95, color: 0x8fa07a })
      );
      yards.receiveShadow = true;
      this.scene.add(yards);
    }

    this.buildMarkings();
    this.buildBuildings(concrete, roofTex, shingle);
    this.buildStreetFurniture();
    this.buildPark();
    this.buildCars();
    this.buildPeds();
    this.buildDistantCity();
  }

  private buildMarkings() {
    const marks: { x: number; z: number; sx: number; sz: number }[] = [];

    for (let line = 0; line <= GRID; line++) {
      const rc = roadCenter(line);
      for (let j = 0; j < GRID; j++) {
        const z0 = blockCenter(j) - BLOCK / 2 + 3;
        const z1 = blockCenter(j) + BLOCK / 2 - 3;
        for (let z = z0; z <= z1; z += 6) {
          marks.push({ x: rc, z, sx: 0.22, sz: 2.6 });
          marks.push({ x: blockCenter(j) + (z - z0) * 0, z: rc, sx: 2.6, sz: 0.22 });
        }
      }
    }

    // Crosswalk stripes on every intersection approach.
    for (let a = 0; a <= GRID; a++) {
      for (let b = 0; b <= GRID; b++) {
        const cx = roadCenter(a);
        const cz = roadCenter(b);
        for (let k = -2; k <= 2; k++) {
          marks.push({ x: cx + k * 1.7, z: cz - ROAD / 2 - 1.7, sx: 0.7, sz: 2.6 });
          marks.push({ x: cx + k * 1.7, z: cz + ROAD / 2 + 1.7, sx: 0.7, sz: 2.6 });
          marks.push({ x: cx - ROAD / 2 - 1.7, z: cz + k * 1.6, sx: 2.6, sz: 0.7 });
          marks.push({ x: cx + ROAD / 2 + 1.7, z: cz + k * 1.6, sx: 2.6, sz: 0.22 + 0.48 });
        }
      }
    }

    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: 0xd9d5c6, roughness: 0.8 });
    const mesh = new THREE.InstancedMesh(plane, mat, marks.length);
    marks.forEach((m, i) => {
      this.tmpMatrix.compose(
        new THREE.Vector3(m.x, 0.03, m.z),
        new THREE.Quaternion(),
        new THREE.Vector3(m.sx, 1, m.sz)
      );
      mesh.setMatrixAt(i, this.tmpMatrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  private buildBuildings(concreteTex: THREE.CanvasTexture, roofTex: THREE.CanvasTexture, shingleTex: THREE.CanvasTexture) {
    const facadeGeos: Record<string, THREE.BufferGeometry[]> = {};
    const roofGeos: THREE.BufferGeometry[] = [];
    const trimGeos: THREE.BufferGeometry[] = [];
    const metalGeos: THREE.BufferGeometry[] = [];
    const gableGeos: THREE.BufferGeometry[] = [];
    const facadeMats: Record<string, THREE.MeshStandardMaterial> = {};

    for (const styleId of Object.keys(FACADE_STYLES)) {
      const spec = FACADE_STYLES[id];
      const { map, emissive } = makeFacadeTexture(spec);
      for (let t = 0; t < TINT_COLORS.length; t++) {
        const mat = new THREE.MeshStandardMaterial({
          map,
          emissiveMap: emissive,
          emissive: new THREE.Color(spec.litColor),
          emissiveIntensity: 0,
          color: TINT_COLORS[t],
          roughness: spec.id === 'glass' ? 0.24 : 0.78,
          metalness: id === 'glass' ? 0.22 : 0.03
        });
        this.emissiveMaterials.push(mat);
        this.facadeMaterials[`${id}:${t}`] = mat;
      }
    }

    const facadeGeos: Record<string, THREE.BufferGeometry[]> = {};
    const roofGeos: THREE.BufferGeometry[] = [];
    const trimGeos: THREE.BufferGeometry[] = [];
    const metalGeos: THREE.BufferGeometry[] = [];
    const gableGeos: THREE.BufferGeometry[] = [];

    for (const b of this.layout.buildings) {
      const baseY = BLOCK_TOP;
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      scaleFacadeUV(geo, b.w, b.h, b.d, FACADE_STYLES[b.style].cellW, FACADE_STYLES[b.style].cellH);
      geo.translate(b.x, baseY + b.h / 2, b.z);
      const key = `${b.style}:${b.tint}`;
      (facadeGeos[key] = facadeGeo[key] || []).push(geo);

      if (b.crown) {
        const crown = new THREE.BoxGeometry(b.crown.w, b.crown.h, b.crown.d);
        scaleFacadeUV(crown, b.crown.w, b.crown.h, b.crown.d, FACADE_STYLES[b.style].cellW, FACADE_STYLES[b.style].cellH);
        crown.translate(b.x, BASE + b + b.crown, b.z);
        facadeGeos.push(crown);
      }
    }
  }
}
