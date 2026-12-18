import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  CURTAIN_FRAGMENT,
  CURTAIN_VERTEX,
  DAWN_RAY_FRAGMENT,
  DAWN_RAY_VERTEX,
  PATH_RIBBON_FRAGMENT,
  PATH_RIBBON_VERTEX,
  createBrushedRoughnessTexture,
  createContactShadowTexture,
  createLinenWeaveTexture,
  createMotherTongueSilverTextures,
  createPlasterAndRoofTextures,
  createPrismScriptTexture,
  createQuartzMatrixTexture,
  createStoneMasonryTextures,
  createVinylTexture,
  createWalnutWoodTextures,
} from './shaders';

/**
 * Builds a razor-tapered flat-ironed hair lock (wide ribbon root tapering to a sharp 2000s emo point)
 * along a 3D Catmull-Rom curve.
 */
function createRazorHairLockGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  widthStart: number,
  widthEnd: number,
  thicknessStart: number,
  thicknessEnd: number,
  radialSegments = 8,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    // Taper smoothly down to a razor-sharp point near the end
    const tipCurve = Math.pow(Math.max(0, 1 - u), 0.58);
    const bladeW = THREE.MathUtils.lerp(widthEnd, widthStart, tipCurve);
    const bladeT = THREE.MathUtils.lerp(thicknessEnd, thicknessStart, tipCurve);

    for (let j = 0; j <= radialSegments; j++) {
      const angle = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = -Math.cos(angle);

      v.x = cos * bladeW;
      v.y = sin * bladeT;

      const nx = v.x * N.x + v.y * B.x;
      const ny = v.x * N.y + v.y * B.y;
      const nz = v.x * N.z + v.y * B.z;

      const nLen = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / nLen, ny / nLen, nz / nLen);
      positions.push(P.x + nx, P.y + ny, P.z + nz);
      uvs.push(u, j / radialSegments);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Legacy helper kept for golden terrace reeds.
 */
function createTaperedStrandGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments = 10,
): THREE.BufferGeometry {
  return createRazorHairLockGeometry(
    curve,
    tubularSegments,
    radiusStart * 1.25,
    radiusEnd * 1.2,
    radiusStart * 0.6,
    radiusEnd * 0.55,
    radialSegments,
  );
}

/**
 * Generates a soft optical glow sprite texture (zero 404s).
 */
function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 250, 242, 1)');
    g.addColorStop(0.18, 'rgba(240, 224, 198, 0.72)');
    g.addColorStop(0.48, 'rgba(195, 167, 122, 0.18)');
    g.addColorStop(1, 'rgba(195, 167, 122, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a crisp 4-point optical jewelry star glint texture for gemstone & silver catchlights.
 */
function createStarGlintTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = size / 2;
    const g = ctx.createRadialGradient(c, c, 0, c, c, 44);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.22, 'rgba(255, 232, 236, 0.72)');
    g.addColorStop(0.65, 'rgba(255, 190, 200, 0.14)');
    g.addColorStop(1, 'rgba(255, 190, 200, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Anamorphic crisp 4-point star needles
    ctx.save();
    ctx.translate(c, c);
    for (let r = 0; r < 2; r++) {
      ctx.rotate(r === 0 ? 0 : Math.PI / 2);
      const beam = ctx.createLinearGradient(-56, 0, 56, 0);
      beam.addColorStop(0, 'rgba(255,255,255,0)');
      beam.addColorStop(0.42, 'rgba(255,244,246,0.45)');
      beam.addColorStop(0.5, 'rgba(255,255,255,0.98)');
      beam.addColorStop(0.58, 'rgba(255,244,246,0.45)');
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a multi-tier faceted brilliant heart-cut gemstone (table, star/kite crown facets,
 * girdle, stepped pavilion, deep culet) with flat facet normals for sparkling Zircônia Granada fire.
 */
function createFacetedHeartGemGeometry(scale = 0.14): THREE.BufferGeometry {
  const outline: [number, number][] = [];
  const steps = 32;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    outline.push([(hx / 16) * scale, ((hy + 2.2) / 16) * scale]);
  }

  const zTable = scale * 0.45;
  const zStar = scale * 0.31;
  const zGirdleTop = scale * 0.15;
  const zGirdleBot = scale * 0.04;
  const zPavMid = -scale * 0.28;
  const zCulet = -scale * 0.68;

  const verts: number[] = [];
  const pushTri = (a: number[], b: number[], c: number[]) => {
    verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const tableCenter = [0, scale * 0.06, zTable];
  const culet = [0, -scale * 0.02, zCulet];

  for (let i = 0; i < steps; i++) {
    const j = (i + 1) % steps;
    const [x0, y0] = outline[i];
    const [x1, y1] = outline[j];

    const tx0 = x0 * 0.56;
    const ty0 = y0 * 0.56 + scale * 0.02;
    const tx1 = x1 * 0.56;
    const ty1 = y1 * 0.56 + scale * 0.02;

    // Alternating star/kite crown ring for multi-angle scintillation flashes
    const starScale0 = i % 2 === 0 ? 0.78 : 0.72;
    const starScale1 = j % 2 === 0 ? 0.78 : 0.72;
    const sx0 = x0 * starScale0;
    const sy0 = y0 * starScale0 + scale * 0.01;
    const sx1 = x1 * starScale1;
    const sy1 = y1 * starScale1 + scale * 0.01;

    const px0 = x0 * 0.54;
    const py0 = y0 * 0.54 - scale * 0.01;
    const px1 = x1 * 0.54;
    const py1 = y1 * 0.54 - scale * 0.01;

    const pT0 = [tx0, ty0, zTable];
    const pT1 = [tx1, ty1, zTable];
    const pS0 = [sx0, sy0, zStar];
    const pS1 = [sx1, sy1, zStar];
    const pGT0 = [x0, y0, zGirdleTop];
    const pGT1 = [x1, y1, zGirdleTop];
    const pGB0 = [x0, y0, zGirdleBot];
    const pGB1 = [x1, y1, zGirdleBot];
    const pP0 = [px0, py0, zPavMid];
    const pP1 = [px1, py1, zPavMid];

    pushTri(tableCenter, pT0, pT1);
    pushTri(pT0, pS0, pS1);
    pushTri(pT0, pS1, pT1);
    pushTri(pS0, pGT0, pGT1);
    pushTri(pS0, pGT1, pS1);
    pushTri(pGT0, pGB0, pGB1);
    pushTri(pGT0, pGB1, pGT1);
    pushTri(pGB0, pP0, pP1);
    pushTri(pGB0, pP1, pGB1);
    pushTri(pP0, culet, pP1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an asymmetrical 6-sided natural hexagonal quartz crystal spire.
 */
function createNaturalQuartzSpireGeometry(): THREE.BufferGeometry {
  const verts: number[] = [];
  const pushTri = (a: number[], b: number[], c: number[]) => {
    verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const hexAngles = [0, 1.02, 2.12, 3.16, 4.18, 5.26];
  const hexRadii = [0.16, 0.145, 0.17, 0.15, 0.165, 0.14];
  const hShaft = 0.88;
  const hTip = 1.24;

  const basePts = hexAngles.map((a, i) => [
    Math.cos(a) * hexRadii[i] * 1.12,
    0,
    Math.sin(a) * hexRadii[i] * 1.12,
  ]);
  const shoulderPts = hexAngles.map((a, i) => [
    Math.cos(a) * hexRadii[i] * 0.92,
    hShaft + (i % 2 === 0 ? 0.04 : -0.02),
    Math.sin(a) * hexRadii[i] * 0.92,
  ]);
  const tip = [0.015, hTip, -0.01];

  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    pushTri(basePts[i], shoulderPts[i], shoulderPts[j]);
    pushTri(basePts[i], shoulderPts[j], basePts[j]);
    pushTri(shoulderPts[i], tip, shoulderPts[j]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted Minimalist 2000s Emo Bust Figure:
 * - Clean alabaster face & slim neck (no uncanny mask-like eye holes or broken chokers)
 * - Open forehead with backward-tilted crown cap + deep side-part diagonal 2000s emo fringe
 * - Sharp jaw-hugging temple locks, teased back/nape spikes & subtle highlight streak
 */
const EmoBustFigure: React.FC<{
  position: [number, number, number];
  rotationY: number;
  fringeDirection: 1 | -1;
  skinColor: string;
  jacketColor: string;
  hairColor: string;
  streakColor: string;
  hasHeadphonesOnNeck?: boolean;
}> = ({
  position,
  rotationY,
  fringeDirection,
  skinColor,
  jacketColor,
  hairColor,
  streakColor,
  hasHeadphonesOnNeck,
}) => {
  const hairSwayRef = useRef<THREE.Group>(null);

  const {
    jacketGeo,
    hoodCollarGeo,
    neckGeo,
    craniumGeo,
    jawGeo,
    noseGeo,
    hairCapGeo,
    bangLocks,
    crownSpikes,
    streakGeo,
    neckBandGeo,
  } = useMemo(() => {
    // 1. Anatomical Jacket / Hoodie Shoulders
    const jacketPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.33, 0.05),
      new THREE.Vector2(0.28, 0.22),
      new THREE.Vector2(0.41, 0.45),
      new THREE.Vector2(0.43, 0.54),
      new THREE.Vector2(0.33, 0.62),
      new THREE.Vector2(0.145, 0.67),
      new THREE.Vector2(0.0, 0.67),
    ];
    const jacket = new THREE.LatheGeometry(jacketPts, 44);
    jacket.scale(1.16, 1.0, 0.58);

    const collar = new THREE.TorusGeometry(0.165, 0.052, 14, 32);
    collar.rotateX(Math.PI * 0.52);
    collar.scale(1.1, 0.9, 1.0);

    const neck = new THREE.CylinderGeometry(0.092, 0.11, 0.25, 24);

    // 2. Sculpted Cranium + Tapered Jaw/Chin + Subtle Nose Bridge
    const cranium = new THREE.SphereGeometry(0.21, 38, 32);
    cranium.scale(0.84, 1.04, 0.96);

    const jaw = new THREE.ConeGeometry(0.15, 0.22, 24);
    jaw.rotateX(Math.PI);
    jaw.scale(0.88, 1.0, 0.84);

    const nose = new THREE.ConeGeometry(0.028, 0.11, 10);
    nose.rotateX(Math.PI * 0.36);

    // 3. Tilted Crown/Back Hair Cap (thetaLength 0.46*PI tilted back so forehead & face stay completely open!)
    const hairCap = new THREE.SphereGeometry(0.228, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.46);
    hairCap.scale(0.92, 1.06, 1.06);

    const d = fringeDirection;

    // 4. SIGNATURE 2000s EMO SIDE-SWEPT CURTAIN FRINGE ("Franjão lateral diagonal")
    const bangSpecs = [
      {
        pts: [
          new THREE.Vector3(-0.14 * d, 0.23, 0.02),
          new THREE.Vector3(0.01 * d, 0.175, 0.218),
          new THREE.Vector3(0.11 * d, 0.04, 0.245),
          new THREE.Vector3(0.18 * d, -0.14, 0.205),
        ],
        w0: 0.068,
        w1: 0.008,
        t0: 0.024,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.11 * d, 0.245, -0.01),
          new THREE.Vector3(0.05 * d, 0.19, 0.205),
          new THREE.Vector3(0.16 * d, 0.06, 0.23),
          new THREE.Vector3(0.22 * d, -0.1, 0.185),
        ],
        w0: 0.065,
        w1: 0.006,
        t0: 0.022,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.16 * d, 0.2, 0.06),
          new THREE.Vector3(-0.04 * d, 0.13, 0.232),
          new THREE.Vector3(0.05 * d, 0.015, 0.252),
          new THREE.Vector3(0.09 * d, -0.11, 0.225),
        ],
        w0: 0.055,
        w1: 0.005,
        t0: 0.02,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.06 * d, 0.25, -0.03),
          new THREE.Vector3(0.12 * d, 0.18, 0.175),
          new THREE.Vector3(0.22 * d, 0.02, 0.19),
          new THREE.Vector3(0.23 * d, -0.22, 0.155),
        ],
        w0: 0.06,
        w1: 0.006,
        t0: 0.022,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(0.08 * d, 0.22, -0.06),
          new THREE.Vector3(0.22 * d, 0.08, 0.08),
          new THREE.Vector3(0.23 * d, -0.1, 0.14),
          new THREE.Vector3(0.16 * d, -0.31, 0.145),
        ],
        w0: 0.056,
        w1: 0.005,
        t0: 0.02,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.17 * d, 0.19, 0.01),
          new THREE.Vector3(-0.22 * d, 0.06, 0.09),
          new THREE.Vector3(-0.21 * d, -0.11, 0.125),
          new THREE.Vector3(-0.14 * d, -0.29, 0.12),
        ],
        w0: 0.05,
        w1: 0.005,
        t0: 0.018,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.15 * d, 0.18, -0.06),
          new THREE.Vector3(-0.23 * d, 0.03, 0.0),
          new THREE.Vector3(-0.24 * d, -0.16, 0.05),
          new THREE.Vector3(-0.18 * d, -0.32, 0.07),
        ],
        w0: 0.054,
        w1: 0.006,
        t0: 0.02,
        t1: 0.004,
      },
    ];

    // 5. TEASED & SPIKY BACK/CROWN LAYERS
    const spikeSpecs = [
      {
        pts: [
          new THREE.Vector3(-0.04 * d, 0.22, -0.06),
          new THREE.Vector3(0.02 * d, 0.31, -0.13),
          new THREE.Vector3(0.06 * d, 0.35, -0.2),
        ],
        w0: 0.048,
        w1: 0.004,
        t0: 0.022,
        t1: 0.003,
      },
      {
        pts: [
          new THREE.Vector3(0.08 * d, 0.21, -0.09),
          new THREE.Vector3(0.18 * d, 0.27, -0.16),
          new THREE.Vector3(0.26 * d, 0.28, -0.23),
        ],
        w0: 0.046,
        w1: 0.004,
        t0: 0.02,
        t1: 0.003,
      },
      {
        pts: [
          new THREE.Vector3(-0.12 * d, 0.2, -0.09),
          new THREE.Vector3(-0.22 * d, 0.24, -0.16),
          new THREE.Vector3(-0.29 * d, 0.22, -0.23),
        ],
        w0: 0.044,
        w1: 0.004,
        t0: 0.02,
        t1: 0.003,
      },
      {
        pts: [
          new THREE.Vector3(0.02 * d, 0.14, -0.16),
          new THREE.Vector3(0.14 * d, 0.15, -0.28),
          new THREE.Vector3(0.22 * d, 0.1, -0.35),
        ],
        w0: 0.05,
        w1: 0.004,
        t0: 0.022,
        t1: 0.003,
      },
      {
        pts: [
          new THREE.Vector3(-0.08 * d, 0.14, -0.16),
          new THREE.Vector3(-0.18 * d, 0.12, -0.28),
          new THREE.Vector3(-0.26 * d, 0.06, -0.34),
        ],
        w0: 0.048,
        w1: 0.004,
        t0: 0.022,
        t1: 0.003,
      },
      {
        pts: [
          new THREE.Vector3(0.06 * d, 0.06, -0.18),
          new THREE.Vector3(0.14 * d, -0.08, -0.25),
          new THREE.Vector3(0.18 * d, -0.26, -0.27),
        ],
        w0: 0.054,
        w1: 0.005,
        t0: 0.022,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(-0.06 * d, 0.06, -0.18),
          new THREE.Vector3(-0.13 * d, -0.08, -0.25),
          new THREE.Vector3(-0.16 * d, -0.27, -0.26),
        ],
        w0: 0.054,
        w1: 0.005,
        t0: 0.022,
        t1: 0.004,
      },
      {
        pts: [
          new THREE.Vector3(0.0, 0.02, -0.19),
          new THREE.Vector3(0.01 * d, -0.12, -0.24),
          new THREE.Vector3(0.02 * d, -0.29, -0.24),
        ],
        w0: 0.058,
        w1: 0.006,
        t0: 0.022,
        t1: 0.004,
      },
    ];

    const streakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1 * d, 0.24, 0.04),
      new THREE.Vector3(0.04 * d, 0.165, 0.228),
      new THREE.Vector3(0.14 * d, 0.03, 0.248),
      new THREE.Vector3(0.2 * d, -0.16, 0.198),
    ]);

    const builtBangs = bangSpecs.map((s) =>
      createRazorHairLockGeometry(
        new THREE.CatmullRomCurve3(s.pts),
        22,
        s.w0,
        s.w1,
        s.t0,
        s.t1,
        8,
      ),
    );
    const builtSpikes = spikeSpecs.map((s) =>
      createRazorHairLockGeometry(
        new THREE.CatmullRomCurve3(s.pts),
        16,
        s.w0,
        s.w1,
        s.t0,
        s.t1,
        8,
      ),
    );
    const streak = createRazorHairLockGeometry(streakCurve, 22, 0.026, 0.004, 0.012, 0.003, 8);

    const hpNeckArc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.17, 0.67, 0.08),
      new THREE.Vector3(-0.19, 0.72, -0.05),
      new THREE.Vector3(0.0, 0.73, -0.16),
      new THREE.Vector3(0.19, 0.72, -0.05),
      new THREE.Vector3(0.17, 0.67, 0.08),
    ]);
    const neckBand = new THREE.TubeGeometry(hpNeckArc, 24, 0.018, 10, false);

    return {
      jacketGeo: jacket,
      hoodCollarGeo: collar,
      neckGeo: neck,
      craniumGeo: cranium,
      jawGeo: jaw,
      noseGeo: nose,
      hairCapGeo: hairCap,
      bangLocks: builtBangs,
      crownSpikes: builtSpikes,
      streakGeo: streak,
      neckBandGeo: neckBand,
    };
  }, [fringeDirection]);

  useEffect(() => {
    return () => {
      jacketGeo.dispose();
      hoodCollarGeo.dispose();
      neckGeo.dispose();
      craniumGeo.dispose();
      jawGeo.dispose();
      noseGeo.dispose();
      hairCapGeo.dispose();
      bangLocks.forEach((g) => g.dispose());
      crownSpikes.forEach((g) => g.dispose());
      streakGeo.dispose();
      neckBandGeo.dispose();
    };
  }, [
    jacketGeo,
    hoodCollarGeo,
    neckGeo,
    craniumGeo,
    jawGeo,
    noseGeo,
    hairCapGeo,
    bangLocks,
    crownSpikes,
    streakGeo,
    neckBandGeo,
  ]);

  useFrame(({ clock }) => {
    if (hairSwayRef.current) {
      hairSwayRef.current.rotation.z =
        Math.sin(clock.getElapsedTime() * 0.9 + fringeDirection) * 0.012;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Anatomical Hoodie / Jacket Bust */}
      <mesh geometry={jacketGeo} castShadow receiveShadow>
        <meshStandardMaterial color={jacketColor} roughness={0.84} metalness={0.08} />
      </mesh>
      <mesh geometry={hoodCollarGeo} position={[0, 0.66, -0.02]} castShadow>
        <meshStandardMaterial color={jacketColor} roughness={0.88} metalness={0.05} />
      </mesh>
      {/* Subtle metallic hoodie zipper line */}
      <mesh position={[0, 0.34, 0.23]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[0.022, 0.56, 0.016]} />
        <meshStandardMaterial color="#b9bcc7" roughness={0.22} metalness={0.92} />
      </mesh>

      {/* Clean Alabaster Neck */}
      <mesh geometry={neckGeo} position={[0, 0.78, 0.01]} castShadow>
        <meshStandardMaterial color={skinColor} roughness={0.54} metalness={0.04} />
      </mesh>

      {/* Over-ear headphones resting around Matheus's hoodie collar */}
      {hasHeadphonesOnNeck && (
        <group>
          <mesh geometry={neckBandGeo}>
            <meshStandardMaterial color="#1b1a20" roughness={0.38} metalness={0.55} />
          </mesh>
          {[-0.17, 0.17].map((cx, i) => (
            <mesh key={i} position={[cx, 0.64, 0.14]} rotation={[0.35, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.072, 0.072, 0.045, 20]} />
              <meshStandardMaterial color="#27252d" roughness={0.28} metalness={0.78} />
            </mesh>
          ))}
        </group>
      )}

      {/* Clean Sculpted Head + Iconic 2000s Swept Fringe */}
      <group position={[0, 1.04, 0.02]}>
        <mesh geometry={craniumGeo} position={[0, 0.03, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={skinColor} roughness={0.52} metalness={0.04} />
        </mesh>
        <mesh geometry={jawGeo} position={[0, -0.09, 0.035]} castShadow>
          <meshStandardMaterial color={skinColor} roughness={0.52} metalness={0.04} />
        </mesh>
        <mesh geometry={noseGeo} position={[0, -0.02, 0.2]}>
          <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.04} />
        </mesh>

        {/* Hair System: Backward-tilted crown cap so forehead stays open, plus swept curtain bangs & spikes */}
        <group ref={hairSwayRef}>
          <mesh
            geometry={hairCapGeo}
            position={[0, 0.045, -0.045]}
            rotation={[-0.38, 0, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color={hairColor}
              roughness={0.26}
              metalness={0.14}
              clearcoat={0.65}
              clearcoatRoughness={0.22}
              sheen={0.95}
              sheenColor="#6e5a72"
            />
          </mesh>

          {bangLocks.map((geo, idx) => (
            <mesh key={`b-${idx}`} geometry={geo} castShadow>
              <meshPhysicalMaterial
                color={hairColor}
                roughness={0.22}
                metalness={0.16}
                clearcoat={0.74}
                clearcoatRoughness={0.18}
                sheen={1.0}
                sheenColor="#846b88"
              />
            </mesh>
          ))}

          {crownSpikes.map((geo, idx) => (
            <mesh key={`s-${idx}`} geometry={geo} castShadow>
              <meshPhysicalMaterial
                color={hairColor}
                roughness={0.26}
                metalness={0.16}
                clearcoat={0.65}
                sheen={0.9}
                sheenColor="#76607a"
              />
            </mesh>
          ))}

          {/* Signature 2000s Emo Highlight Streak */}
          <mesh geometry={streakGeo} position={[0, 0.003, 0.008]} castShadow>
            <meshPhysicalMaterial
              color={streakColor}
              roughness={0.24}
              metalness={0.18}
              clearcoat={0.72}
              sheen={0.9}
              sheenColor="#e0b5bf"
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * 1. CENA 01 — Dois Emos (2000s Side-Swept Fringes, Studded Choker, Neck Headphones) & Walnut Turntable
 */
export const EmoPairAndTurntableModel: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, reducedMotion }) => {
  const discRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();

  const resources = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const vinylMap = createVinylTexture(maxAniso);
    const brushedRough = createBrushedRoughnessTexture();
    const walnut = createWalnutWoodTextures(maxAniso);
    const stone = createStoneMasonryTextures(maxAniso);
    const shadowTex = createContactShadowTexture();

    const plinthShape = new THREE.Shape();
    const w = 1.46;
    const h = 1.14;
    const r = 0.08;
    plinthShape.moveTo(-w + r, -h);
    plinthShape.lineTo(w - r, -h);
    plinthShape.quadraticCurveTo(w, -h, w, -h + r);
    plinthShape.lineTo(w, h - r);
    plinthShape.quadraticCurveTo(w, h, w - r, h);
    plinthShape.lineTo(-w + r, h);
    plinthShape.quadraticCurveTo(-w, h, -w, h - r);
    plinthShape.lineTo(-w, -h + r);
    plinthShape.quadraticCurveTo(-w, -h, -w + r, -h);

    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 4,
    });
    plinthGeo.rotateX(-Math.PI / 2);

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.02, 0.36, -0.66),
      new THREE.Vector3(0.99, 0.4, -0.22),
      new THREE.Vector3(0.85, 0.38, 0.18),
      new THREE.Vector3(0.61, 0.34, 0.46),
    ]);
    const armGeo = new THREE.TubeGeometry(armCurve, 36, 0.018, 12, false);

    return { vinylMap, brushedRough, walnut, stone, shadowTex, plinthGeo, armGeo };
  }, [gl]);

  useEffect(() => {
    return () => {
      resources.vinylMap.dispose();
      resources.brushedRough.dispose();
      resources.walnut.map.dispose();
      resources.walnut.bumpMap.dispose();
      resources.stone.map.dispose();
      resources.stone.bumpMap.dispose();
      resources.shadowTex.dispose();
      resources.plinthGeo.dispose();
      resources.armGeo.dispose();
    };
  }, [resources]);

  useFrame((_, delta) => {
    if (!reducedMotion && discRef.current) {
      discRef.current.rotation.y -= delta * 0.48;
    }
  });

  return (
    <group position={position} rotation={[0.04, -0.22, 0]}>
      {/* Architectural basalt stage plinth with brass border ring */}
      <mesh position={[0, -0.3, 0]} receiveShadow>
        <cylinderGeometry args={[3.5, 3.95, 0.6, 52]} />
        <meshStandardMaterial
          map={resources.stone.map}
          bumpMap={resources.stone.bumpMap}
          bumpScale={0.035}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.5, 0.018, 10, 64]} />
        <meshStandardMaterial color="#C3A77A" roughness={0.25} metalness={0.92} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <planeGeometry args={[6.0, 4.8]} />
        <meshBasicMaterial map={resources.shadowTex} transparent opacity={0.58} depthWrite={false} />
      </mesh>

      {/* Two Iconic 2000s Emo Busts Standing Side-by-Side (mirroring swept fringes!) */}
      <EmoBustFigure
        position={[-1.42, 0.0, 0.06]}
        rotationY={0.34}
        fringeDirection={1}
        skinColor="#d4cbc2"
        jacketColor="#16151c"
        hairColor="#0c0b10"
        streakColor="#4a4859"
        hasHeadphonesOnNeck
      />
      <EmoBustFigure
        position={[-0.44, 0.0, -0.48]}
        rotationY={-0.12}
        fringeDirection={-1}
        skinColor="#e2d9d0"
        jacketColor="#4a1d2d"
        hairColor="#0e0c12"
        streakColor="#942945"
      />

      {/* Crisp portrait key + rim lights carving out the jet-black 2000s emo fringes */}
      <pointLight position={[-0.95, 1.8, 1.65]} color="#f5e6d8" intensity={3.2} distance={7.5} />
      <pointLight position={[-0.85, 2.1, -1.6]} color="#d4b483" intensity={2.4} distance={7} />
      <pointLight position={[1.2, 1.3, 1.6]} color="#f5e3cc" intensity={1.8} distance={6.5} />

      {/* 12-Part Walnut & Brushed-Aluminum Audiophile Turntable */}
      <group position={[0.92, 0.05, 0.26]} rotation={[0.03, -0.1, 0]}>
        {/* Brass isolation cone feet */}
        {[
          [-1.12, 0.025, -0.88],
          [1.12, 0.025, -0.88],
          [-1.12, 0.025, 0.88],
          [1.12, 0.025, 0.88],
        ].map(([fx, fy, fz], i) => (
          <mesh key={i} position={[fx, fy, fz]}>
            <cylinderGeometry args={[0.06, 0.09, 0.05, 18]} />
            <meshStandardMaterial color="#C3A77A" roughness={0.22} metalness={0.92} />
          </mesh>
        ))}

        {/* Walnut cabinet */}
        <mesh geometry={resources.plinthGeo} position={[0, 0.05, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={resources.walnut.map}
            bumpMap={resources.walnut.bumpMap}
            bumpScale={0.022}
            roughness={0.38}
            metalness={0.08}
          />
        </mesh>

        {/* Sub-platter well & brushed steel strobe rim */}
        <mesh position={[-0.18, 0.265, 0.02]}>
          <cylinderGeometry args={[0.97, 0.97, 0.02, 52]} />
          <meshStandardMaterial color="#18171c" roughness={0.48} metalness={0.7} />
        </mesh>
        <mesh position={[-0.18, 0.295, 0.02]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.94, 0.05, 52]} />
          <meshStandardMaterial
            color="#dcd7cf"
            roughness={0.2}
            roughnessMap={resources.brushedRough}
            metalness={0.92}
          />
        </mesh>

        {/* Grooved Spinning LP Vinyl Disc */}
        <mesh ref={discRef} position={[-0.18, 0.332, 0.02]} castShadow>
          <cylinderGeometry args={[0.89, 0.89, 0.016, 64]} />
          <meshStandardMaterial map={resources.vinylMap} roughness={0.18} metalness={0.38} />
        </mesh>

        <mesh position={[-0.18, 0.365, 0.02]}>
          <cylinderGeometry args={[0.022, 0.022, 0.08, 16]} />
          <meshStandardMaterial color="#f0ece4" roughness={0.1} metalness={0.96} />
        </mesh>

        {/* Pitch fader & brass power dial */}
        <mesh position={[1.08, 0.275, 0.72]}>
          <cylinderGeometry args={[0.065, 0.075, 0.045, 24]} />
          <meshStandardMaterial color="#C3A77A" roughness={0.2} metalness={0.94} />
        </mesh>

        {/* Gimbal housing, counterweight, S-arm & cartridge */}
        <mesh position={[1.02, 0.3, -0.66]}>
          <cylinderGeometry args={[0.14, 0.16, 0.11, 24]} />
          <meshStandardMaterial color="#27272c" roughness={0.3} metalness={0.84} />
        </mesh>
        <mesh geometry={resources.armGeo}>
          <meshStandardMaterial color="#C3A77A" roughness={0.16} metalness={0.95} />
        </mesh>
        <mesh position={[1.04, 0.36, -0.8]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.058, 0.058, 0.1, 20]} />
          <meshStandardMaterial color="#C3A77A" roughness={0.2} metalness={0.94} />
        </mesh>
        <mesh position={[0.58, 0.338, 0.5]} rotation={[0, -0.5, 0]}>
          <boxGeometry args={[0.065, 0.032, 0.125]} />
          <meshStandardMaterial color="#542A39" roughness={0.35} metalness={0.45} />
        </mesh>

        {/* Hinged Smoked Acrylic Dustcover propped open at 26 degrees (zero overlap, clean offset) */}
        <group position={[0, 0.26, -1.08]} rotation={[-0.44, 0, 0]}>
          <mesh position={[0, 0.06, 1.06]}>
            <boxGeometry args={[2.86, 0.025, 2.18]} />
            <meshPhysicalMaterial
              color="#1e1b22"
              roughness={0.08}
              metalness={0.05}
              clearcoat={1}
              transparent
              opacity={0.26}
              depthWrite={false}
            />
          </mesh>
          {[-1.05, 1.05].map((hx, idx) => (
            <mesh key={idx} position={[hx, 0.03, 0.04]}>
              <boxGeometry args={[0.14, 0.06, 0.08]} />
              <meshStandardMaterial color="#C3A77A" roughness={0.24} metalness={0.92} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

/**
 * 2. CENA 01b — Nocturnal Memory Gallery: 5 Smoked-Glass Manuscript Plates + Catenary Brass Threads
 */
export const MessagePrismsModel: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, reducedMotion }) => {
  const itemsRef = useRef<(THREE.Group | null)[]>([]);
  const { gl } = useThree();

  const { scriptTex, stone, frameGeo, arcGeo1, arcGeo2 } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();

    const outer = new THREE.Shape();
    outer.moveTo(-0.46, -0.62);
    outer.lineTo(0.46, -0.62);
    outer.lineTo(0.46, 0.62);
    outer.lineTo(-0.46, 0.62);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.41, -0.57);
    hole.lineTo(0.41, -0.57);
    hole.lineTo(0.41, 0.57);
    hole.lineTo(-0.41, 0.57);
    hole.closePath();
    outer.holes.push(hole);

    const fGeo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    fGeo.center();

    // Catenary gold threads linking memory plates across the gap
    const a1 = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, 0.72, 0.35),
        new THREE.Vector3(-0.6, 0.08, -0.05),
        new THREE.Vector3(0.15, 0.35, -0.45),
      ]),
      32,
      0.01,
      8,
      false,
    );
    const a2 = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.15, 0.35, -0.45),
        new THREE.Vector3(0.75, 0.12, -0.1),
        new THREE.Vector3(1.32, 0.8, 0.25),
      ]),
      32,
      0.01,
      8,
      false,
    );

    return {
      scriptTex: createPrismScriptTexture(maxAniso),
      stone: createStoneMasonryTextures(maxAniso),
      frameGeo: fGeo,
      arcGeo1: a1,
      arcGeo2: a2,
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      scriptTex.dispose();
      stone.map.dispose();
      stone.bumpMap.dispose();
      frameGeo.dispose();
      arcGeo1.dispose();
      arcGeo2.dispose();
    };
  }, [scriptTex, stone, frameGeo, arcGeo1, arcGeo2]);

  const offsets = useMemo(
    () => [
      { pos: [-1.35, 0.72, 0.35] as [number, number, number], rot: [0.05, 0.36, -0.04] as [number, number, number], scale: 0.96 },
      { pos: [-0.58, 1.05, -0.2] as [number, number, number], rot: [-0.03, 0.18, 0.02] as [number, number, number], scale: 0.78 },
      { pos: [0.15, 0.35, -0.45] as [number, number, number], rot: [-0.04, -0.24, 0.03] as [number, number, number], scale: 0.9 },
      { pos: [0.76, 1.12, -0.15] as [number, number, number], rot: [0.04, -0.35, -0.03] as [number, number, number], scale: 0.74 },
      { pos: [1.32, 0.8, 0.25] as [number, number, number], rot: [0.05, -0.2, 0.05] as [number, number, number], scale: 0.94 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    itemsRef.current.forEach((child, i) => {
      if (!child) return;
      const base = offsets[i];
      child.position.y = base.pos[1] + Math.sin(t * 0.55 + i * 1.7) * 0.08;
      child.rotation.y = base.rot[1] + Math.cos(t * 0.32 + i) * 0.06;
    });
  });

  return (
    <group position={position}>
      {/* Golden threads connecting the memory plates */}
      <mesh geometry={arcGeo1}>
        <meshStandardMaterial color="#C3A77A" roughness={0.25} metalness={0.92} />
      </mesh>
      <mesh geometry={arcGeo2}>
        <meshStandardMaterial color="#A87982" roughness={0.25} metalness={0.92} />
      </mesh>

      {offsets.map((item, i) => (
        <group key={i}>
          {i % 2 === 0 && (
            <group position={[item.pos[0], -0.92, item.pos[2]]}>
              <mesh receiveShadow>
                <cylinderGeometry args={[0.28, 0.4, 0.82, 16]} />
                <meshStandardMaterial
                  map={stone.map}
                  bumpMap={stone.bumpMap}
                  bumpScale={0.035}
                  roughness={0.86}
                />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.31, 0.31, 0.04, 16]} />
                <meshStandardMaterial color="#C3A77A" roughness={0.28} metalness={0.9} />
              </mesh>
            </group>
          )}

          <group
            ref={(el) => {
              itemsRef.current[i] = el;
            }}
            position={item.pos}
            rotation={item.rot}
            scale={item.scale}
          >
            <mesh geometry={frameGeo} castShadow>
              <meshStandardMaterial color="#C3A77A" roughness={0.22} metalness={0.9} />
            </mesh>

            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.8, 1.1, 0.016]} />
              <meshPhysicalMaterial
                color="#261b22"
                roughness={0.1}
                metalness={0.08}
                transparent
                opacity={0.68}
                clearcoat={1}
                ior={1.52}
              />
            </mesh>

            <mesh position={[0, -0.02, 0.026]}>
              <planeGeometry args={[0.74, 0.96]} />
              <meshBasicMaterial map={scriptTex} transparent opacity={0.92} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}
      <pointLight position={[0, 1.6, 1.8]} color="#f0d5b8" intensity={2.2} distance={8} />
    </group>
  );
};

/**
 * 3. CENA 02 — Monumental Stone Sanctuary Portal, Suspended Dawn Astrolabe Halo & Golden Reeds
 */
export const DawnHorizonMonumentModel: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, reducedMotion }) => {
  const rayMatRef = useRef<THREE.ShaderMaterial>(null);
  const haloOuterRef = useRef<THREE.Mesh>(null);
  const haloInnerRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();

  const { stone, archGeo, glowTex, reedGeo } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const sTex = createStoneMasonryTextures(maxAniso);
    const gTex = createGlowSpriteTexture();

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.45, -0.1, 0),
      new THREE.Vector3(-1.24, 1.45, 0),
      new THREE.Vector3(-0.62, 2.45, 0),
      new THREE.Vector3(0.0, 2.75, 0),
      new THREE.Vector3(0.62, 2.45, 0),
      new THREE.Vector3(1.24, 1.45, 0),
      new THREE.Vector3(1.45, -0.1, 0),
    ]);
    const aGeo = new THREE.TubeGeometry(archCurve, 64, 0.17, 16, false);

    const reedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.04, 0.45, 0.02),
      new THREE.Vector3(0.11, 0.92, -0.02),
    ]);
    const rGeo = createTaperedStrandGeometry(reedCurve, 12, 0.022, 0.004, 6);

    return { stone: sTex, archGeo: aGeo, glowTex: gTex, reedGeo: rGeo };
  }, [gl]);

  const rayUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.28 },
      uColor: { value: new THREE.Color('#C3A77A') },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      stone.map.dispose();
      stone.bumpMap.dispose();
      archGeo.dispose();
      glowTex.dispose();
      reedGeo.dispose();
    };
  }, [stone, archGeo, glowTex, reedGeo]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (rayMatRef.current) rayMatRef.current.uniforms.uTime.value = t;
    if (haloOuterRef.current && !reducedMotion) {
      haloOuterRef.current.rotation.y = t * 0.18;
      haloOuterRef.current.rotation.x = Math.sin(t * 0.25) * 0.12;
    }
    if (haloInnerRef.current && !reducedMotion) {
      haloInnerRef.current.rotation.y = -t * 0.24;
      haloInnerRef.current.rotation.z = t * 0.12;
    }
  });

  const reedCoords: [number, number, number, number][] = [
    [-2.05, 0.02, 0.45, 0.3],
    [-1.88, 0.02, 0.72, 1.1],
    [-1.72, 0.02, 0.25, -0.5],
    [1.82, 0.02, 0.52, -0.8],
    [2.04, 0.02, 0.28, 0.6],
    [1.92, 0.02, -0.35, 1.8],
    [-1.95, 0.02, -0.45, -1.4],
  ];

  return (
    <group position={position} rotation={[0, -0.18, 0]}>
      {/* Stepped sanctuary stone terraces */}
      <mesh position={[0, -0.38, 0]} receiveShadow>
        <cylinderGeometry args={[2.75, 3.6, 0.56, 40]} />
        <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.04} roughness={0.88} />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.3, 0.16, 40]} />
        <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.03} roughness={0.85} />
      </mesh>

      {/* Twin flanking stone plinth piers */}
      {[-1.45, 1.45].map((px, i) => (
        <mesh key={i} position={[px, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.36, 0.48]} />
          <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.03} roughness={0.82} />
        </mesh>
      ))}

      {/* Sculpted Stone Portal Arch */}
      <mesh geometry={archGeo} position={[0, 0.05, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.035} roughness={0.78} metalness={0.12} />
      </mesh>

      {/* Suspended Kinetic Brass Dawn Astrolabe Rings */}
      <group position={[0, 1.42, 0]}>
        <mesh ref={haloOuterRef}>
          <torusGeometry args={[0.68, 0.018, 12, 48]} />
          <meshStandardMaterial color="#C3A77A" roughness={0.18} metalness={0.94} />
        </mesh>
        <mesh ref={haloInnerRef}>
          <torusGeometry args={[0.46, 0.012, 12, 40]} />
          <meshStandardMaterial color="#A87982" roughness={0.22} metalness={0.92} />
        </mesh>
        <sprite scale={[2.9, 2.9, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ebd0a0"
            transparent
            opacity={0.82}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Slender golden terrace reeds */}
      {reedCoords.map(([rx, ry, rz, rotY], i) => (
        <mesh
          key={i}
          geometry={reedGeo}
          position={[rx, ry, rz]}
          rotation={[0, rotY, 0]}
          scale={0.95 + (i % 3) * 0.18}
        >
          <meshStandardMaterial color="#C3A77A" roughness={0.45} metalness={0.55} />
        </mesh>
      ))}

      <pointLight position={[0, 1.45, 0.5]} color="#edc384" intensity={2.8} distance={9} />

      <mesh position={[0.45, 2.3, -1.6]} rotation={[0.25, 0, 0.16]}>
        <coneGeometry args={[2.3, 7.2, 24, 1, true]} />
        <shaderMaterial
          ref={rayMatRef}
          vertexShader={DAWN_RAY_VERTEX}
          fragmentShader={DAWN_RAY_FRAGMENT}
          uniforms={rayUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/**
 * Reusable Hero Jewelry Sculpture:
 * Authentic Saire Joias "Par de Alianças Mother Tongue Zircônia Granada (Prata 950)"
 * with high-contrast oxidized/mirror Prata 950 PBR maps, sculpted 4-prong setting,
 * faceted crimson Zircônia Granada heart, and animated scintillation glints.
 */
const MotherTongueRingPair: React.FC<{
  scale?: number;
  reducedMotion: boolean;
  enableRectLights?: boolean;
}> = ({ scale = 1, reducedMotion, enableRectLights = false }) => {
  const { gl } = useThree();
  const glintGemRef = useRef<THREE.Sprite>(null);
  const glintRimRef = useRef<THREE.Sprite>(null);
  const softboxLeftRef = useRef<THREE.RectAreaLight>(null);
  const softboxRightRef = useRef<THREE.RectAreaLight>(null);

  const resources = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const starGlintTex = createStarGlintTexture();
    const silverFala = createMotherTongueSilverTextures('fala', maxAniso);
    const silverMother = createMotherTongueSilverTextures('mother', maxAniso);

    // Sleek, slender ring band dimensions (slim wall thickness + refined band height)
    const outerRadius = 0.54;
    const bandHalfH = 0.088;
    const outerProfile = [
      new THREE.Vector2(outerRadius - 0.008, -bandHalfH),
      new THREE.Vector2(outerRadius, -bandHalfH * 0.58),
      new THREE.Vector2(outerRadius + 0.006, 0),
      new THREE.Vector2(outerRadius, bandHalfH * 0.58),
      new THREE.Vector2(outerRadius - 0.008, bandHalfH),
    ];
    const outerBandGeo = new THREE.LatheGeometry(outerProfile, 120, -Math.PI, Math.PI * 2);

    const innerProfile = [
      new THREE.Vector2(0.496, -bandHalfH - 0.001),
      new THREE.Vector2(outerRadius - 0.008, -bandHalfH - 0.001),
      new THREE.Vector2(outerRadius - 0.008, -bandHalfH + 0.007),
      new THREE.Vector2(0.506, -bandHalfH + 0.014),
      new THREE.Vector2(0.492, 0),
      new THREE.Vector2(0.506, bandHalfH - 0.014),
      new THREE.Vector2(outerRadius - 0.008, bandHalfH - 0.007),
      new THREE.Vector2(outerRadius - 0.008, bandHalfH + 0.001),
      new THREE.Vector2(0.496, bandHalfH + 0.001),
      new THREE.Vector2(0.491, 0),
      new THREE.Vector2(0.496, -bandHalfH - 0.001),
    ];
    const innerBandGeo = new THREE.LatheGeometry(innerProfile, 100);

    const garnetGeo = createFacetedHeartGemGeometry(0.128);

    return {
      starGlintTex,
      silverFala,
      silverMother,
      outerBandGeo,
      innerBandGeo,
      garnetGeo,
    };
  }, [gl]);

  useEffect(() => {
    if (softboxLeftRef.current) softboxLeftRef.current.lookAt(0, 0.1, 0);
    if (softboxRightRef.current) softboxRightRef.current.lookAt(0, 0.1, 0);
  }, []);

  useEffect(() => {
    return () => {
      resources.starGlintTex.dispose();
      resources.silverFala.map.dispose();
      resources.silverFala.bumpMap.dispose();
      resources.silverFala.roughnessMap.dispose();
      resources.silverFala.metalnessMap.dispose();
      resources.silverMother.map.dispose();
      resources.silverMother.bumpMap.dispose();
      resources.silverMother.roughnessMap.dispose();
      resources.silverMother.metalnessMap.dispose();
      resources.outerBandGeo.dispose();
      resources.innerBandGeo.dispose();
      resources.garnetGeo.dispose();
    };
  }, [resources]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (glintGemRef.current) {
      const pulse = 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(t * 1.45)), 3);
      const s = 0.24 + pulse * 0.16;
      glintGemRef.current.scale.set(s, s, 1);
      glintGemRef.current.material.opacity = 0.42 + pulse * 0.48;
    }
    if (glintRimRef.current) {
      const pulse2 = 0.4 + 0.6 * Math.pow(Math.max(0, Math.cos(t * 1.15 + 0.8)), 4);
      const s2 = 0.16 + pulse2 * 0.14;
      glintRimRef.current.scale.set(s2, s2, 1);
      glintRimRef.current.material.opacity = 0.25 + pulse2 * 0.55;
    }
  });

  return (
    <group scale={scale}>
      {/* Dedicated studio jewelry softboxes for creamy elongated silver specular ribbons */}
      {enableRectLights && (
        <>
          <rectAreaLight
            ref={softboxLeftRef}
            position={[-1.1, 1.5, 1.45]}
            intensity={8.2}
            width={2.6}
            height={0.75}
            color="#f8fbff"
          />
          <rectAreaLight
            ref={softboxRightRef}
            position={[1.3, 1.05, 1.35]}
            intensity={5.6}
            width={2.1}
            height={0.65}
            color="#ffeedb"
          />
        </>
      )}

      {/* RING A: "FALA·AMO" — Slim band tilted forward-left on the quartz crest */}
      <group position={[-0.31, -0.04, 0.12]} rotation={[0.48, -0.14, -0.44]}>
        <mesh geometry={resources.innerBandGeo} castShadow>
          <meshPhysicalMaterial
            color="#f6f8fc"
            roughness={0.075}
            metalness={1.0}
            clearcoat={0.45}
            clearcoatRoughness={0.05}
            envMapIntensity={2.4}
          />
        </mesh>
        <mesh geometry={resources.outerBandGeo} castShadow>
          <meshPhysicalMaterial
            map={resources.silverFala.map}
            bumpMap={resources.silverFala.bumpMap}
            bumpScale={0.055}
            roughnessMap={resources.silverFala.roughnessMap}
            metalnessMap={resources.silverFala.metalnessMap}
            roughness={1.0}
            metalness={1.0}
            clearcoat={0.28}
            clearcoatRoughness={0.12}
            envMapIntensity={2.5}
          />
        </mesh>

        {/* Subtle silver rim catchlight star */}
        <sprite ref={glintRimRef} position={[0.16, 0.08, 0.53]} scale={[0.2, 0.2, 1]}>
          <spriteMaterial
            map={resources.starGlintTex}
            color="#ffffff"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* RING B: "MOTHER [Illuminated Wine-Crimson Heart Garnet] TONGUE" — Slim band resting diagonally */}
      <group position={[0.25, 0.16, -0.02]} rotation={[0.24, 0.08, 0.34]}>
        <mesh geometry={resources.innerBandGeo} castShadow>
          <meshPhysicalMaterial
            color="#f6f8fc"
            roughness={0.075}
            metalness={1.0}
            clearcoat={0.45}
            clearcoatRoughness={0.05}
            envMapIntensity={2.4}
          />
        </mesh>
        <mesh geometry={resources.outerBandGeo} castShadow>
          <meshPhysicalMaterial
            map={resources.silverMother.map}
            bumpMap={resources.silverMother.bumpMap}
            bumpScale={0.055}
            roughnessMap={resources.silverMother.roughnessMap}
            metalnessMap={resources.silverMother.metalnessMap}
            roughness={1.0}
            metalness={1.0}
            clearcoat={0.28}
            clearcoatRoughness={0.12}
            envMapIntensity={2.5}
          />
        </mesh>

        {/* Sculpted Heart-Cut Zircônia Granada + 4-Claw Prata 950 Setting on the slim band */}
        <group position={[0, 0, 0.542]}>
          {/* Dark oxidized collet seat + slim polished silver gallery rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.105, 0.028, 24]} />
            <meshStandardMaterial color="#141318" roughness={0.78} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <torusGeometry args={[0.096, 0.011, 12, 32]} />
            <meshPhysicalMaterial
              color="#f8f9fd"
              roughness={0.07}
              metalness={1.0}
              envMapIntensity={2.5}
            />
          </mesh>

          {/* 4 Delicate Tapered Silver Claws hugging the heart stone */}
          {[
            { pos: [-0.078, 0.074, 0.038] as [number, number, number], rot: [0.45, 0.35, -0.5] as [number, number, number] },
            { pos: [0.078, 0.074, 0.038] as [number, number, number], rot: [0.45, -0.35, 0.5] as [number, number, number] },
            { pos: [-0.056, -0.062, 0.036] as [number, number, number], rot: [-0.42, 0.3, 0.45] as [number, number, number] },
            { pos: [0.056, -0.062, 0.036] as [number, number, number], rot: [-0.42, -0.3, -0.45] as [number, number, number] },
          ].map((claw, i) => (
            <mesh key={i} position={claw.pos} rotation={claw.rot}>
              <capsuleGeometry args={[0.013, 0.026, 6, 12]} />
              <meshPhysicalMaterial
                color="#fbfcfe"
                roughness={0.06}
                metalness={1.0}
                clearcoat={0.5}
                envMapIntensity={2.6}
              />
            </mesh>
          ))}

          {/* Deep Illuminated Wine-Crimson Faceted Heart-Cut Zircônia Granada */}
          <mesh geometry={resources.garnetGeo} position={[0, 0.006, 0.035]}>
            <meshPhysicalMaterial
              color="#680012"
              emissive="#a8021d"
              emissiveIntensity={1.25}
              roughness={0.018}
              metalness={0.06}
              ior={2.25}
              reflectivity={1.0}
              clearcoat={1.0}
              clearcoatRoughness={0.01}
              specularIntensity={1.0}
              specularColor="#fff2f4"
              envMapIntensity={3.5}
              flatShading
            />
          </mesh>

          {/* Local deep wine-red internal radiance & crisp crown star catchlight */}
          <pointLight position={[0, 0.01, 0.14]} color="#d90429" intensity={0.9} distance={1.1} />
          <sprite ref={glintGemRef} position={[0.026, 0.035, 0.104]} scale={[0.24, 0.24, 1]}>
            <spriteMaterial
              map={resources.starGlintTex}
              color="#ff3352"
              transparent
              opacity={0.78}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>
      </group>
    </group>
  );
};

/**
 * 4. CENA 04 — Authentic Saire Joias "Par de Alianças Mother Tongue Zircônia Granada (Prata 950)"
 * Mounted prominently on a 28-crystal backlit translucent quartz cluster & dark basalt museum plinth.
 */
export const MotherTongueRingsModel: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
  enableRectLights?: boolean;
}> = ({ position, reducedMotion, enableRectLights = false }) => {
  const clusterGroupRef = useRef<THREE.Group>(null);
  const crystalsRef = useRef<THREE.InstancedMesh>(null);
  const { gl } = useThree();

  const resources = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const stone = createStoneMasonryTextures(maxAniso);
    const matrixTex = createQuartzMatrixTexture(maxAniso);
    const quartzGeo = createNaturalQuartzSpireGeometry();

    return {
      shadowTex,
      stone,
      matrixTex,
      quartzGeo,
    };
  }, [gl]);

  const crystalCount = 28;
  useEffect(() => {
    const mesh = crystalsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < crystalCount; i++) {
      const goldenAngle = i * 2.39996;
      const ringRadius = i === 0 ? 0.04 : 0.18 + Math.sqrt(i / crystalCount) * 0.96;
      const x = Math.cos(goldenAngle) * ringRadius;
      const z = Math.sin(goldenAngle) * ringRadius * 0.85;
      const y = 0.06 - ringRadius * 0.08;

      dummy.position.set(x, y, z);
      const tiltX = Math.sin(goldenAngle) * (0.28 + ringRadius * 0.42);
      const tiltZ = -Math.cos(goldenAngle) * (0.28 + ringRadius * 0.42);
      dummy.rotation.set(tiltX, goldenAngle * 0.7, tiltZ);

      const sXZ = i < 4 ? 1.15 : 0.62 + (i % 5) * 0.13;
      const sY = i < 4 ? 0.88 + (i % 2) * 0.18 : 0.52 + (i % 4) * 0.16;
      dummy.scale.set(sXZ, sY, sXZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const shade = 0.88 + (i % 4) * 0.04;
      color.setRGB(shade, shade * 0.99, shade * 1.03);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  useEffect(() => {
    return () => {
      resources.shadowTex.dispose();
      resources.stone.map.dispose();
      resources.stone.bumpMap.dispose();
      resources.matrixTex.map.dispose();
      resources.matrixTex.bumpMap.dispose();
      resources.quartzGeo.dispose();
    };
  }, [resources]);

  useFrame(({ clock }) => {
    if (clusterGroupRef.current && !reducedMotion) {
      clusterGroupRef.current.rotation.y = -0.08 + Math.sin(clock.getElapsedTime() * 0.36) * 0.16;
    }
  });

  return (
    <group position={position}>
      {/* Grounded dark basalt museum plinth */}
      <mesh position={[0, -0.22, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.65, 1.95, 0.54, 48]} />
        <meshStandardMaterial
          map={resources.stone.map}
          bumpMap={resources.stone.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.014, 10, 56]} />
        <meshStandardMaterial color="#D4B483" roughness={0.22} metalness={0.94} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
        <planeGeometry args={[3.6, 3.6]} />
        <meshBasicMaterial map={resources.shadowTex} transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* Rotatable Crystal Matrix + Prominent Interlocked Mother Tongue Pair */}
      <group ref={clusterGroupRef} position={[0, 0.06, 0]}>
        <mesh position={[0, 0.12, 0]} scale={[1.25, 0.36, 1.12]} receiveShadow castShadow>
          <icosahedronGeometry args={[1.05, 2]} />
          <meshStandardMaterial
            map={resources.matrixTex.map}
            bumpMap={resources.matrixTex.bumpMap}
            bumpScale={0.05}
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>

        {/* 28 Instanced Raw Faceted Hexagonal Quartz Spires with crystal iridescence */}
        <instancedMesh
          ref={crystalsRef}
          args={[resources.quartzGeo, undefined, crystalCount]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#f0f2f8"
            roughness={0.08}
            metalness={0.06}
            clearcoat={1}
            clearcoatRoughness={0.04}
            ior={1.55}
            iridescence={0.32}
            iridescenceIOR={1.38}
            envMapIntensity={2.6}
            transparent
            opacity={0.88}
            flatShading
          />
        </instancedMesh>

        {/* Hero Mother Tongue Pair scaled up cleanly for unmistakable jewel prominence */}
        <group position={[0, 1.06, 0.1]}>
          <MotherTongueRingPair
            scale={1.26}
            reducedMotion={reducedMotion}
            enableRectLights={enableRectLights}
          />
        </group>

        {/* Multi-angle jewelry lights for crisp silver highlights & garnet refraction */}
        <pointLight position={[-0.75, 2.0, 1.7]} color="#ffffff" intensity={4.0} distance={7.5} />
        <pointLight position={[0.85, 1.55, 1.4]} color="#ffd8d2" intensity={3.2} distance={6.5} />
        <pointLight position={[0.0, 1.85, -1.35]} color="#e8ecfa" intensity={3.4} distance={7} />
      </group>
    </group>
  );
};

/**
 * 5. CENA 05 — Contemporary Glass-and-Timber Courtyard Residence with Interior Hearth & Cypresses
 */
export const HomeOnHorizonModel: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, reducedMotion }) => {
  const curtainMatRef = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();

  const resources = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const stone = createStoneMasonryTextures(maxAniso);
    const walnut = createWalnutWoodTextures(maxAniso);
    const { plasterMap, plasterBump, roofMap, roofBump } =
      createPlasterAndRoofTextures(maxAniso);
    const linenWeave = createLinenWeaveTexture();

    return {
      shadowTex,
      stone,
      walnut,
      plasterMap,
      plasterBump,
      roofMap,
      roofBump,
      linenWeave,
    };
  }, [gl]);

  const curtainUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#F0ECE7') },
      uOpacity: { value: 0.78 },
      uWeaveMap: { value: resources.linenWeave },
    }),
    [resources.linenWeave],
  );

  useEffect(() => {
    return () => {
      resources.shadowTex.dispose();
      resources.stone.map.dispose();
      resources.stone.bumpMap.dispose();
      resources.walnut.map.dispose();
      resources.walnut.bumpMap.dispose();
      resources.plasterMap.dispose();
      resources.plasterBump.dispose();
      resources.roofMap.dispose();
      resources.roofBump.dispose();
      resources.linenWeave.dispose();
    };
  }, [resources]);

  useFrame(({ clock }) => {
    if (curtainMatRef.current) {
      curtainMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    }
  });

  return (
    <group position={position} rotation={[0, -0.32, 0]}>
      {/* Hillside stone plinth */}
      <mesh position={[0, -0.32, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 5.6, 0.64, 44]} />
        <meshStandardMaterial map={resources.stone.map} bumpMap={resources.stone.bumpMap} bumpScale={0.04} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[6.4, 5.2]} />
        <meshBasicMaterial map={resources.shadowTex} transparent opacity={0.6} depthWrite={false} />
      </mesh>

      {/* Stepped Travertine & Timber Deck Terrace */}
      <mesh position={[0, 0.12, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 0.24, 2.8]} />
        <meshStandardMaterial map={resources.stone.map} bumpMap={resources.stone.bumpMap} bumpScale={0.035} roughness={0.86} />
      </mesh>
      <mesh position={[0.35, 0.26, 0.95]} receiveShadow>
        <boxGeometry args={[2.9, 0.04, 1.1]} />
        <meshStandardMaterial map={resources.walnut.map} bumpMap={resources.walnut.bumpMap} bumpScale={0.02} roughness={0.65} />
      </mesh>

      {/* Main Plaster Residence Volume */}
      <mesh position={[-0.45, 1.0, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 1.48, 1.85]} />
        <meshStandardMaterial map={resources.plasterMap} bumpMap={resources.plasterBump} bumpScale={0.025} roughness={0.84} />
      </mesh>

      {/* Architectural Walnut Cladding Side Wing */}
      <mesh position={[1.1, 0.85, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 1.18, 1.55]} />
        <meshStandardMaterial map={resources.walnut.map} bumpMap={resources.walnut.bumpMap} bumpScale={0.025} roughness={0.58} />
      </mesh>

      {/* Cantilevered Slate & Timber Soffit Roof */}
      <mesh position={[0.1, 1.82, 0.1]} rotation={[0.035, 0, -0.045]} castShadow>
        <boxGeometry args={[4.2, 0.15, 2.75]} />
        <meshStandardMaterial map={resources.roofMap} bumpMap={resources.roofBump} bumpScale={0.035} roughness={0.7} metalness={0.18} />
      </mesh>
      <mesh position={[0.1, 1.72, 0.1]} rotation={[0.035, 0, -0.045]}>
        <boxGeometry args={[4.05, 0.04, 2.6]} />
        <meshStandardMaterial map={resources.walnut.map} roughness={0.66} />
      </mesh>

      {/* Stone Chimney */}
      <mesh position={[-1.12, 1.98, -0.48]} castShadow>
        <boxGeometry args={[0.36, 1.25, 0.36]} />
        <meshStandardMaterial map={resources.stone.map} bumpMap={resources.stone.bumpMap} bumpScale={0.03} roughness={0.86} />
      </mesh>

      {/* Walnut Front Door */}
      <mesh position={[-1.12, 0.78, 0.76]}>
        <boxGeometry args={[0.52, 1.04, 0.05]} />
        <meshStandardMaterial map={resources.walnut.map} bumpMap={resources.walnut.bumpMap} bumpScale={0.02} roughness={0.54} />
      </mesh>

      {/* Panoramic Living Room Hearth Window with Pendant Lamp Inside */}
      <group position={[0.62, 0.98, 0.76]}>
        <mesh>
          <boxGeometry args={[1.44, 1.12, 0.12]} />
          <meshStandardMaterial map={resources.walnut.map} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.28, 0.96]} />
          <meshStandardMaterial color="#f8dca9" emissive="#C3A77A" emissiveIntensity={1.65} roughness={0.25} />
        </mesh>
        {/* Warm pendant dome silhouette inside window */}
        <mesh position={[-0.22, 0.2, 0.09]}>
          <coneGeometry args={[0.12, 0.08, 16]} />
          <meshStandardMaterial color="#2a1c19" roughness={0.5} />
        </mesh>
        {[-0.32, 0.32].map((mx, i) => (
          <mesh key={i} position={[mx, 0, 0.098]}>
            <boxGeometry args={[0.036, 0.98, 0.03]} />
            <meshStandardMaterial color="#1f181c" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.28, 0, 0.135]}>
          <planeGeometry args={[0.62, 0.92, 18, 18]} />
          <shaderMaterial
            ref={curtainMatRef}
            vertexShader={CURTAIN_VERTEX}
            fragmentShader={CURTAIN_FRAGMENT}
            uniforms={curtainUniforms}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Courtyard cypress columns flanking terrace */}
      {[
        [-2.25, 0.04, 0.9],
        [2.28, 0.04, 0.65],
      ].map(([tx, ty, tz], idx) => (
        <group key={idx} position={[tx, ty, tz]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.065, 1.1, 10]} />
            <meshStandardMaterial color="#2c1d18" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.35, 0]} castShadow>
            <coneGeometry args={[0.32, 1.3, 12]} />
            <meshStandardMaterial color="#21251f" roughness={0.9} />
          </mesh>
        </group>
      ))}

      <pointLight position={[0.62, 0.98, 1.75]} color="#f2c688" intensity={3.0} distance={9.5} decay={2} />
    </group>
  );
};

/**
 * 6. CENA 06 & 07 FINALE — Sanctuary Pier on Calm Mirror Water, Intertwined Ascending Ribbons & Horizon Dawn Ring
 */
export const TomorrowHorizonSanctuary: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
  enableRectLights?: boolean;
}> = ({ position, reducedMotion, enableRectLights = false }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const raysRef = useRef<THREE.ShaderMaterial>(null);
  const spiralRef = useRef<THREE.Group>(null);
  const altarRingsRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const { walnut, stone, glowTex, spiralA, spiralB } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const wTex = createWalnutWoodTextures(maxAniso);
    const sTex = createStoneMasonryTextures(maxAniso);
    const gTex = createGlowSpriteTexture();

    // Two intertwined ascending golden/rose promise ribbons rising cleanly above the ring altar
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const angle = u * Math.PI * 3.0;
      const r = (1 - u * 0.65) * 0.62;
      const y = 1.42 + u * 3.45;
      ptsA.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r));
    }
    const geoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 72, 0.03, 10, false);
    const geoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 72, 0.03, 10, false);

    return { walnut: wTex, stone: sTex, glowTex: gTex, spiralA: geoA, spiralB: geoB };
  }, [gl]);

  const rayUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.24 },
      uColor: { value: new THREE.Color('#C3A77A') },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      walnut.map.dispose();
      walnut.bumpMap.dispose();
      stone.map.dispose();
      stone.bumpMap.dispose();
      glowTex.dispose();
      spiralA.dispose();
      spiralB.dispose();
    };
  }, [walnut, stone, glowTex, spiralA, spiralB]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (raysRef.current) raysRef.current.uniforms.uTime.value = t;
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * 0.06;
    }
    if (spiralRef.current && !reducedMotion) {
      spiralRef.current.rotation.y = t * 0.22;
    }
    if (altarRingsRef.current && !reducedMotion) {
      altarRingsRef.current.rotation.y = -0.1 + Math.sin(t * 0.4) * 0.18;
    }
  });

  // 14 pier timber planks stretching out onto the lake
  const planks = Array.from({ length: 14 }, (_, i) => i);

  return (
    <group position={position}>
      {/* Timber boardwalk pier extending from shoreline (+6) to sanctuary platform (0) */}
      {planks.map((i) => (
        <mesh key={i} position={[0, 0.08, 6.2 - i * 0.54]} receiveShadow>
          <boxGeometry args={[2.1, 0.07, 0.44]} />
          <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.02} roughness={0.72} />
        </mesh>
      ))}

      {/* Pier support posts & warm golden lanterns */}
      {[-1.08, 1.08].map((px) =>
        [5.4, 2.7, 0.2].map((pz, j) => (
          <group key={`${px}-${j}`} position={[px, 0, pz]}>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.075, 0.09, 1.35, 12]} />
              <meshStandardMaterial map={walnut.map} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.085, 0.065, 0.14, 12]} />
              <meshStandardMaterial color="#C3A77A" roughness={0.28} metalness={0.88} />
            </mesh>
            <sprite position={[0, 0.82, 0]} scale={[0.7, 0.7, 1]}>
              <spriteMaterial
                map={glowTex}
                color="#f4cb8e"
                transparent
                opacity={0.85}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        )),
      )}

      {/* Circular Basalt Sanctuary Platform at the End of the Pier */}
      <mesh position={[0, -0.05, -0.9]} receiveShadow>
        <cylinderGeometry args={[2.4, 2.7, 0.36, 44]} />
        <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.035} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.13, -0.9]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.38, 0.022, 12, 56]} />
        <meshStandardMaterial color="#C3A77A" roughness={0.22} metalness={0.94} />
      </mesh>

      {/* Elevated Sanctuary Rings Altar Centerpiece ("Eu escolheria você outra vez") */}
      <group position={[0, 0.14, -0.9]}>
        <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.76, 0.92, 0.48, 36]} />
          <meshStandardMaterial map={stone.map} bumpMap={stone.bumpMap} bumpScale={0.03} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.016, 12, 48]} />
          <meshStandardMaterial color="#D4B483" roughness={0.18} metalness={0.95} />
        </mesh>
        <group ref={altarRingsRef} position={[0, 0.92, 0]}>
          <MotherTongueRingPair
            scale={0.98}
            reducedMotion={reducedMotion}
            enableRectLights={enableRectLights}
          />
        </group>
        <pointLight position={[0, 1.45, 1.1]} color="#ffffff" intensity={3.2} distance={5.5} />
        <pointLight position={[0.45, 1.1, 0.95]} color="#ffd4ca" intensity={2.2} distance={4.5} />
      </group>

      {/* Monumental Horizon Dawn Ring ("O Nosso Amanhã") */}
      <group position={[0, 2.35, -2.4]}>
        <mesh ref={ringRef}>
          <torusGeometry args={[2.35, 0.055, 16, 72]} />
          <meshStandardMaterial color="#C3A77A" roughness={0.18} metalness={0.95} envMapIntensity={1.8} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.02, 0.022, 12, 64]} />
          <meshStandardMaterial color="#A87982" roughness={0.24} metalness={0.9} />
        </mesh>
        <sprite position={[0, -0.1, -0.3]} scale={[6.8, 6.8, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#f5d5a1"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Ascending Intertwined Rose & Gold Promise Ribbons */}
      <group ref={spiralRef} position={[0, 0.1, -1.0]}>
        <mesh geometry={spiralA}>
          <meshStandardMaterial
            color="#A87982"
            emissive="#A87982"
            emissiveIntensity={0.9}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
        <mesh geometry={spiralB}>
          <meshStandardMaterial
            color="#C3A77A"
            emissive="#C3A77A"
            emissiveIntensity={0.95}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
      </group>

      <pointLight position={[0, 2.2, -1.4]} color="#f5cf93" intensity={3.4} distance={16} />

      <mesh position={[0, 3.2, -3.5]} rotation={[0.25, 0, 0]}>
        <coneGeometry args={[3.4, 8.8, 28, 1, true]} />
        <shaderMaterial
          ref={raysRef}
          vertexShader={DAWN_RAY_VERTEX}
          fragmentShader={DAWN_RAY_FRAGMENT}
          uniforms={rayUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/**
 * 7. Two Luminous Life Paths extending all the way into the Horizon Sanctuary Pier + 4-Star Constellation
 */
export const TwoPathsAndConstellation: React.FC<{
  sceneCursorRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}> = ({ sceneCursorRef, reducedMotion }) => {
  const matARef = useRef<THREE.ShaderMaterial>(null);
  const matBRef = useRef<THREE.ShaderMaterial>(null);
  const familyLineRef = useRef<THREE.Line>(null);
  const stonesRef = useRef<THREE.InstancedMesh>(null);
  const { gl } = useThree();

  const { tubeGeoA, tubeGeoB, familyLineObj, stoneGeo, stoneMat, glowTex } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const stoneTex = createStoneMasonryTextures(maxAniso);
    const gTex = createGlowSpriteTexture();

    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 1.05, -4.0),
      new THREE.Vector3(-2.1, 0.35, -12.0),
      new THREE.Vector3(-3.8, -0.35, -22.0),
      new THREE.Vector3(-2.6, 0.25, -32.5),
      new THREE.Vector3(-1.2, 0.22, -40.5),
      new THREE.Vector3(-0.22, 0.1, -48.0),
      new THREE.Vector3(-0.55, 0.06, -58.0),
      new THREE.Vector3(-0.35, -0.78, -68.0),
      new THREE.Vector3(0.0, -0.9, -79.0),
    ]);

    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.3, -0.65, -4.0),
      new THREE.Vector3(2.2, 0.25, -12.0),
      new THREE.Vector3(3.9, 0.72, -22.0),
      new THREE.Vector3(2.5, -0.3, -32.5),
      new THREE.Vector3(1.15, 0.25, -40.5),
      new THREE.Vector3(0.22, 0.1, -48.0),
      new THREE.Vector3(0.55, 0.06, -58.0),
      new THREE.Vector3(0.35, -0.78, -68.0),
      new THREE.Vector3(0.0, -0.9, -79.0),
    ]);

    const tubeA = new THREE.TubeGeometry(curveA, 200, 0.044, 10, false);
    const tubeB = new THREE.TubeGeometry(curveB, 200, 0.044, 10, false);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.9, 0.45, 0),
      new THREE.Vector3(0.9, 0.55, 0),
      new THREE.Vector3(1.55, -0.35, 0.2),
      new THREE.Vector3(-1.45, -0.25, 0.2),
      new THREE.Vector3(-0.9, 0.45, 0),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#C3A77A',
      transparent: true,
      opacity: 0.4,
    });
    const fLine = new THREE.Line(lineGeo, lineMat);

    const sGeo = new THREE.CylinderGeometry(0.42, 0.52, 0.14, 14);
    const sMat = new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.06,
    });

    return {
      tubeGeoA: tubeA,
      tubeGeoB: tubeB,
      familyLineObj: fLine,
      stoneGeo: sGeo,
      stoneMat: sMat,
      glowTex: gTex,
    };
  }, [gl]);

  useEffect(() => {
    const mesh = stonesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 29; i++) {
      const z = -6 - i * 2.1;
      const x = Math.sin(i * 0.4) * 0.8;
      dummy.position.set(x, -1.16, z);
      dummy.rotation.y = i * 0.55;
      const scale = 0.85 + (i % 3) * 0.14;
      dummy.scale.set(scale, 1, scale * 0.85);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  const uniformsA = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 1 },
      uOpacity: { value: 0.88 },
      uColor: { value: new THREE.Color('#A87982') },
      uGlowColor: { value: new THREE.Color('#F0ECE7') },
    }),
    [],
  );

  const uniformsB = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 1 },
      uOpacity: { value: 0.88 },
      uColor: { value: new THREE.Color('#C3A77A') },
      uGlowColor: { value: new THREE.Color('#F0ECE7') },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      tubeGeoA.dispose();
      tubeGeoB.dispose();
      familyLineObj.geometry.dispose();
      (familyLineObj.material as THREE.Material).dispose();
      stoneGeo.dispose();
      stoneMat.map?.dispose();
      stoneMat.bumpMap?.dispose();
      stoneMat.dispose();
      glowTex.dispose();
    };
  }, [tubeGeoA, tubeGeoB, familyLineObj, stoneGeo, stoneMat, glowTex]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const p = THREE.MathUtils.clamp(sceneCursorRef.current / 16, 0, 1);
    const reveal = THREE.MathUtils.clamp(0.18 + p * 1.15, 0.18, 1.0);

    if (matARef.current) {
      matARef.current.uniforms.uTime.value = t;
      matARef.current.uniforms.uProgress.value = reveal;
      matARef.current.uniforms.uOpacity.value = 0.88;
    }
    if (matBRef.current) {
      matBRef.current.uniforms.uTime.value = t + 1.8;
      matBRef.current.uniforms.uProgress.value = reveal;
      matBRef.current.uniforms.uOpacity.value = 0.88;
    }
  });

  const starPositions: [number, number, number][] = [
    [-0.9, 0.45, 0],
    [0.9, 0.55, 0],
    [1.55, -0.35, 0.2],
    [-1.45, -0.25, 0.2],
  ];

  return (
    <group>
      <instancedMesh ref={stonesRef} args={[stoneGeo, stoneMat, 29]} receiveShadow />

      <mesh geometry={tubeGeoA}>
        <shaderMaterial
          ref={matARef}
          vertexShader={PATH_RIBBON_VERTEX}
          fragmentShader={PATH_RIBBON_FRAGMENT}
          uniforms={uniformsA}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={tubeGeoB}>
        <shaderMaterial
          ref={matBRef}
          vertexShader={PATH_RIBBON_VERTEX}
          fragmentShader={PATH_RIBBON_FRAGMENT}
          uniforms={uniformsB}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Optical bokeh 4-star family constellation over the Residence */}
      <group position={[-1.4, 2.75, -58]}>
        <primitive object={familyLineObj} ref={familyLineRef} />
        {starPositions.map((pos, idx) => (
          <sprite key={idx} position={pos} scale={idx < 2 ? [0.68, 0.68, 1] : [0.5, 0.5, 1]}>
            <spriteMaterial
              map={glowTex}
              color={idx % 2 === 0 ? '#F0ECE7' : '#C3A77A'}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
};
