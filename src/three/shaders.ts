import * as THREE from 'three';

/**
 * Volumetric atmospheric sky dome shader.
 */
export const SKY_DOME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SKY_DOME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWarmth;
  uniform float uHorizonGlow;
  uniform vec3 uAccentColor;

  varying vec2 vUv;
  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float elevation = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec2 cloudUv = dir.xy * 1.8 + vec2(uTime * 0.012, -uTime * 0.008);
    float n1 = fbm(cloudUv);
    float n2 = fbm(cloudUv * 2.2 - vec2(uTime * 0.018, 0.0));
    float mist = smoothstep(0.28, 0.85, n1 * 0.65 + n2 * 0.35);

    vec3 obsidian = vec3(0.028, 0.03, 0.042);       // deep night #07080B
    vec3 nightIndigo = vec3(0.065, 0.072, 0.115);   // crisp nocturnal slate
    vec3 deepWine = vec3(0.21, 0.085, 0.13);        // rich bordeaux #542A39
    vec3 dawnGold = vec3(0.76, 0.62, 0.42);         // luminous champagne #C3A77A

    vec3 skyMood = mix(deepWine, nightIndigo, 0.35);
    skyMood = mix(skyMood, dawnGold * 0.62, smoothstep(0.45, 0.95, uWarmth));
    skyMood = mix(skyMood, uAccentColor * 0.32, 0.18);

    float horizonBand = exp(-abs(dir.y + 0.03) * 4.4);
    float zenithFade = smoothstep(0.02, 0.78, elevation);

    vec3 col = mix(nightIndigo * 0.58, obsidian, zenithFade);
    col += skyMood * mist * 0.38;
    col += mix(deepWine * 0.9, dawnGold * 0.78, uWarmth) * horizonBand * (0.28 + uHorizonGlow * 0.46);
    col = mix(col, obsidian, zenithFade * 0.52);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Luminous trajectory ribbon shader for the two life paths.
 */
export const PATH_RIBBON_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const PATH_RIBBON_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uGlowColor;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float rim = 1.0 - abs(dot(viewDir, normalize(vNormal)));
    float core = pow(max(0.0, dot(viewDir, normalize(vNormal))), 1.5);

    float pulsePos = fract(uTime * 0.14);
    float pulseDist = abs(vUv.x - pulsePos);
    pulseDist = min(pulseDist, 1.0 - pulseDist);
    float pulse = exp(-pulseDist * 18.0) * 0.85;

    float reveal = 1.0 - smoothstep(uProgress - 0.06, uProgress + 0.01, vUv.x);

    vec3 col = mix(uColor, uGlowColor, core * 0.6 + pulse * 0.7);
    float alpha = (0.36 + core * 0.45 + rim * 0.25 + pulse * 0.45) * reveal * uOpacity;

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

/**
 * Soft bokeh dust motes & stars particle shader.
 */
export const BOKEH_PARTICLES_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDriftSpeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 * uDriftSpeed + aPhase) * 0.22;
    pos.x += cos(uTime * 0.25 * uDriftSpeed + aPhase * 1.3) * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.0, -mvPosition.z);
    gl_PointSize = clamp((aScale * 34.0 * uPixelRatio) / dist, 1.5, 28.0);

    float twinkle = 0.65 + 0.35 * sin(uTime * 1.1 + aPhase * 2.7);
    float depthFade = smoothstep(42.0, 6.0, dist);
    vAlpha = twinkle * depthFade;
  }
`;

export const BOKEH_PARTICLES_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;

    float softGlow = exp(-d * d * 14.0);
    float core = smoothstep(0.22, 0.0, d);
    float alpha = (softGlow * 0.65 + core * 0.5) * vAlpha * uOpacity;

    gl_FragColor = vec4(vColor, alpha);
  }
`;

/**
 * Subtle atmospheric depth haze softly diffused behind encounter scenes.
 */
export const ROMANTIC_MIST_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTrail;
  uniform float uTrailDir;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    vec3 pos = position;
    pos.x += sin(uTime * 0.12 + aPhase) * 0.45;
    pos.x += uTrail * uTrailDir * (0.28 + 0.35 * sin(aPhase * 1.7));
    pos.y += cos(uTime * 0.09 + aPhase * 1.3) * 0.18;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(2.0, -mvPosition.z);
    gl_PointSize = clamp((aScale * 130.0 * uPixelRatio) / dist, 8.0, 115.0);

    float breathe = 0.78 + 0.22 * sin(uTime * 0.22 + aPhase * 1.9);
    float nearFade = smoothstep(4.2, 9.5, dist);
    float farFade = smoothstep(34.0, 12.0, dist);
    vAlpha = breathe * nearFade * farFade * (1.0 + uTrail * 0.25);
  }
`;

export const ROMANTIC_MIST_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float gauss = exp(-d * d * 12.0) * smoothstep(0.5, 0.06, d);
    float alpha = gauss * vAlpha * uOpacity;

    if (alpha < 0.0015) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/**
 * Fine suspended romantic dewdrop bokeh motes drifting smoothly in encounter backgrounds.
 */
export const ROMANTIC_DEW_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTrail;
  uniform float uTrailDir;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vTrail;

  void main() {
    vColor = aColor;
    vTrail = clamp(uTrail, 0.0, 1.0);

    vec3 pos = position;
    pos.y += sin(uTime * 0.28 + aPhase) * 0.26 + cos(uTime * 0.16 + aPhase * 1.7) * 0.1;
    pos.x += cos(uTime * 0.2 + aPhase * 1.4) * 0.22;
    pos.x += vTrail * uTrailDir * (0.45 + 0.65 * fract(aPhase * 1.37));
    pos.z += sin(uTime * 0.15 + aPhase * 1.1) * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.5, -mvPosition.z);
    gl_PointSize = clamp((aScale * (18.0 + vTrail * 6.0) * uPixelRatio) / dist, 1.5, 16.0);

    float shimmer = 0.58 + 0.42 * sin(uTime * 0.9 + aPhase * 3.1);
    float nearFade = smoothstep(2.8, 6.2, dist);
    float farFade = smoothstep(32.0, 9.0, dist);
    vAlpha = shimmer * nearFade * farFade * (1.0 + vTrail * 0.48);
  }
`;

export const ROMANTIC_DEW_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTrail;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;

    float halo = exp(-d * d * 16.0) * 0.62;
    float core = smoothstep(0.19, 0.0, d) * 0.68;
    float edgeMask = smoothstep(0.5, 0.22, d);
    float alpha = (halo + core) * edgeMask * vAlpha * uOpacity;

    if (alpha < 0.002) discard;
    vec3 glowTint = mix(vColor, vec3(1.0, 0.95, 0.88), vTrail * 0.32);
    gl_FragColor = vec4(glowTint, alpha);
  }
`;

/**
 * Delicate stardust wake activated gently when swiping between chapters on mobile.
 */
export const SWIPE_TRAIL_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTrail;
  uniform float uTrailDir;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float trail = clamp(uTrail, 0.0, 1.0);

    vec3 pos = position;
    float lag = fract(aPhase * 0.73);
    pos.x += (1.0 - trail) * (-uTrailDir) * (0.9 + lag * 1.35);
    pos.x += trail * uTrailDir * (0.35 + lag * 0.85);
    pos.y += sin(pos.x * 0.6 + uTime * 1.1 + aPhase) * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.8, -mvPosition.z);
    gl_PointSize = clamp((aScale * (14.0 + trail * 10.0) * uPixelRatio) / dist, 1.5, 13.0);

    float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + aPhase * 3.7);
    float depthFade = smoothstep(24.0, 5.0, dist);
    vAlpha = twinkle * depthFade * smoothstep(0.03, 0.28, trail) * trail;
  }
`;

export const SWIPE_TRAIL_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;

    float halo = exp(-d * d * 18.0) * 0.65;
    float core = smoothstep(0.18, 0.0, d) * 0.85;
    float edgeMask = smoothstep(0.5, 0.2, d);
    float alpha = (halo + core) * edgeMask * vAlpha * 0.58;

    if (alpha < 0.002) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/**
 * Sheer textured linen curtain wind shader for Scene 05 (Nossa Família).
 */
export const CURTAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float swayFactor = pow(1.0 - uv.y, 1.35);
    float wave = sin(uv.x * 8.0 + uTime * 1.3) * 0.048
               + cos(uv.y * 5.0 - uTime * 0.9) * 0.032;
    pos.z += wave * swayFactor;
    pos.x += sin(uTime * 0.7 + uv.y * 3.0) * 0.025 * swayFactor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const CURTAIN_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform sampler2D uWeaveMap;
  varying vec2 vUv;

  void main() {
    float fold = 0.85 + 0.15 * sin(vUv.x * 26.0);
    float weave = texture2D(uWeaveMap, vUv * 4.0).r;
    float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    gl_FragColor = vec4(uColor * fold * (0.86 + weave * 0.18), uOpacity * edgeFade);
  }
`;

/**
 * Serene reflective horizon plane shader for Scene 06 (O Nosso Amanhã).
 */
export const HORIZON_WATER_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w = sin(pos.x * 0.65 + uTime * 0.45) * 0.06
            + cos(pos.z * 0.8 - uTime * 0.35) * 0.05;
    pos.y += w;
    vWave = w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const HORIZON_WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWarmth;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    float centerStreak = exp(-abs(vUv.x - 0.5) * 7.0);
    float shimmer = 0.5 + 0.5 * sin(vUv.y * 85.0 - uTime * 1.4 + vWave * 14.0);
    vec3 baseCol = vec3(0.035, 0.038, 0.054);
    vec3 goldReflect = vec3(0.84, 0.72, 0.52);
    vec3 roseReflect = vec3(0.68, 0.46, 0.54);

    vec3 reflectCol = mix(roseReflect, goldReflect, uWarmth);
    vec3 col = baseCol + reflectCol * centerStreak * (0.32 + shimmer * 0.44) * (1.0 - vUv.y * 0.42);
    float edgeFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    gl_FragColor = vec4(col, uOpacity * edgeFade);
  }
`;

/**
 * Volumetric Dawn God-Ray Beam Shader (Scene 02 & Scene 06).
 */
export const DAWN_RAY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const DAWN_RAY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(viewDir, normalize(vNormal))), 1.8);
    float vertFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float shimmer = 0.85 + 0.15 * sin(uTime * 0.6 + vUv.x * 12.0);
    gl_FragColor = vec4(uColor, fresnel * vertFade * shimmer * uOpacity);
  }
`;

// ---------------------------------------------------------------------------
// Procedural PBR CanvasTexture Generators (Zero external 404s)
// ---------------------------------------------------------------------------

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')];
}

export function createVinylTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, size, size);

    for (let r = 90; r < 248; r += 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        r % 12 === 0 ? 'rgba(240, 236, 231, 0.09)' : 'rgba(255, 255, 255, 0.025)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 86);
    grad.addColorStop(0, '#633142');
    grad.addColorStop(0.75, '#421e2b');
    grad.addColorStop(1, '#261219');
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(195, 167, 122, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#09090B';
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBrushedRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  if (ctx) {
    ctx.fillStyle = '#8e8e8e';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 115 + Math.floor(Math.random() * 68);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createWalnutWoodTextures(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedo, ctxA] = makeCanvas(size);
  const [bump, ctxB] = makeCanvas(size);

  if (ctxA && ctxB) {
    ctxA.fillStyle = '#2d1c18';
    ctxA.fillRect(0, 0, size, size);
    ctxB.fillStyle = '#808080';
    ctxB.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const grain = Math.sin(y * 0.08) * 14 + (Math.random() - 0.5) * 16;
      const r = Math.min(255, Math.max(0, 52 + grain));
      const g = Math.min(255, Math.max(0, 31 + grain * 0.65));
      const b = Math.min(255, Math.max(0, 26 + grain * 0.5));
      ctxA.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctxA.fillRect(0, y, size, 2);

      const bv = Math.min(255, Math.max(0, 128 + grain * 2.5)) | 0;
      ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxB.fillRect(0, y, size, 2);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createStoneMasonryTextures(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedo, ctxA] = makeCanvas(size);
  const [bump, ctxB] = makeCanvas(size);

  if (ctxA && ctxB) {
    ctxA.fillStyle = '#1b181d';
    ctxA.fillRect(0, 0, size, size);
    ctxB.fillStyle = '#404040';
    ctxB.fillRect(0, 0, size, size);

    const rows = 8;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const colW = size / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const y = r * rowH;
        const v = 34 + Math.floor(Math.random() * 18);
        ctxA.fillStyle = `rgb(${v + 4},${v},${v + 5})`;
        ctxA.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

        const bv = 135 + Math.floor(Math.random() * 65);
        ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctxB.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      }
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createPlasterAndRoofTextures(maxAnisotropy = 4): {
  plasterMap: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  roofMap: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [pA, ctxPA] = makeCanvas(size);
  const [pB, ctxPB] = makeCanvas(size);
  if (ctxPA && ctxPB) {
    ctxPA.fillStyle = '#473c3f';
    ctxPA.fillRect(0, 0, size, size);
    ctxPB.fillStyle = '#808080';
    ctxPB.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const s = 1 + Math.random() * 3;
      const delta = Math.floor((Math.random() - 0.5) * 20);
      ctxPA.fillStyle = `rgb(${71 + delta},${60 + delta},${63 + delta})`;
      ctxPA.fillRect(x, y, s, s);
      const bv = 128 + delta * 3;
      ctxPB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxPB.fillRect(x, y, s, s);
    }
  }

  const [rA, ctxRA] = makeCanvas(size);
  const [rB, ctxRB] = makeCanvas(size);
  if (ctxRA && ctxRB) {
    ctxRA.fillStyle = '#1b1a22';
    ctxRA.fillRect(0, 0, size, size);
    ctxRB.fillStyle = '#555555';
    ctxRB.fillRect(0, 0, size, size);
    const rows = 10;
    const h = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6;
      const w = size / cols;
      const off = (r % 2) * (w * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = 26 + Math.floor(Math.random() * 14);
        ctxRA.fillStyle = `rgb(${shade},${shade},${shade + 7})`;
        ctxRA.fillRect(c * w + off + 1, r * h + 1, w - 2, h - 2);
        const bv = 120 + Math.floor(Math.random() * 70);
        ctxRB.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctxRB.fillRect(c * w + off + 1, r * h + 1, w - 2, h - 2);
      }
    }
  }

  const plasterMap = new THREE.CanvasTexture(pA);
  plasterMap.colorSpace = THREE.SRGBColorSpace;
  plasterMap.wrapS = plasterMap.wrapT = THREE.RepeatWrapping;
  plasterMap.anisotropy = maxAnisotropy;

  const plasterBump = new THREE.CanvasTexture(pB);
  plasterBump.wrapS = plasterBump.wrapT = THREE.RepeatWrapping;

  const roofMap = new THREE.CanvasTexture(rA);
  roofMap.colorSpace = THREE.SRGBColorSpace;
  roofMap.wrapS = roofMap.wrapT = THREE.RepeatWrapping;
  roofMap.repeat.set(3, 3);
  roofMap.anisotropy = maxAnisotropy;

  const roofBump = new THREE.CanvasTexture(rB);
  roofBump.wrapS = roofBump.wrapT = THREE.RepeatWrapping;
  roofBump.repeat.set(3, 3);

  return { plasterMap, plasterBump, roofMap, roofBump };
}

export function createTerrainTextures(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedo, ctxA] = makeCanvas(size);
  const [bump, ctxB] = makeCanvas(size);

  if (ctxA && ctxB) {
    ctxA.fillStyle = '#0d0e14';
    ctxA.fillRect(0, 0, size, size);
    ctxB.fillStyle = '#707070';
    ctxB.fillRect(0, 0, size, size);

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 1 + Math.random() * 4;
      const d = Math.floor((Math.random() - 0.45) * 16);
      ctxA.fillStyle = `rgba(${16 + d},${17 + d},${24 + d},0.45)`;
      ctxA.beginPath();
      ctxA.arc(x, y, rad, 0, Math.PI * 2);
      ctxA.fill();

      const bv = Math.min(255, Math.max(0, 128 + d * 4));
      ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.4)`;
      ctxB.beginPath();
      ctxB.arc(x, y, rad, 0, Math.PI * 2);
      ctxB.fill();
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 12);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 12);

  return { map, bumpMap };
}

export function createLinenWeaveTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  if (ctx) {
    ctx.fillStyle = '#d8d2cb';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPrismScriptTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Delicate illuminated manuscript margin rule
    ctx.strokeStyle = 'rgba(195, 167, 122, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 44, size - 72, size - 88);

    // Organic flowing handwritten verses
    ctx.lineCap = 'round';
    for (let row = 0; row < 9; row++) {
      const y = 104 + row * 34;
      const w = row === 8 ? 110 : 190 + ((row * 37) % 120);
      ctx.strokeStyle =
        row === 0 || row === 5
          ? 'rgba(195, 167, 122, 0.78)'
          : 'rgba(240, 236, 231, 0.56)';
      ctx.lineWidth = row === 0 ? 4.2 : 2.5;
      ctx.beginPath();
      ctx.moveTo(76, y);
      for (let s = 1; s <= 6; s++) {
        const sx = 76 + (w * s) / 6;
        const sy = y + Math.sin(row * 1.9 + s * 2.1) * 4.5;
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Subtle dark-wine wax seal motif at bottom right
    const grad = ctx.createRadialGradient(384, 412, 4, 384, 412, 26);
    grad.addColorStop(0, 'rgba(168, 121, 130, 0.85)');
    grad.addColorStop(0.7, 'rgba(84, 42, 57, 0.9)');
    grad.addColorStop(1, 'rgba(84, 42, 57, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(384, 412, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createQuartzMatrixTexture(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedo, ctxA] = makeCanvas(size);
  const [bump, ctxB] = makeCanvas(size);
  if (ctxA && ctxB) {
    ctxA.fillStyle = '#c9c4be';
    ctxA.fillRect(0, 0, size, size);
    ctxB.fillStyle = '#757575';
    ctxB.fillRect(0, 0, size, size);

    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1 + Math.random() * 6;
      const v = 160 + Math.floor(Math.random() * 88);
      ctxA.fillStyle = `rgba(${v},${v - 4},${v - 10},0.48)`;
      ctxA.beginPath();
      ctxA.arc(x, y, r, 0, Math.PI * 2);
      ctxA.fill();

      const bv = 70 + Math.floor(Math.random() * 175);
      ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.55)`;
      ctxB.beginPath();
      ctxB.arc(x, y, r, 0, Math.PI * 2);
      ctxB.fill();
    }
  }
  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  return { map, bumpMap };
}

/**
 * Artisan oxidized 950 silver ring outer-band texture matching Saire Joias "Mother Tongue":
 * tall carved relief typography ("FALA AMO" / "MOTHER   TONGUE") with deep blackened crevices,
 * hammered brutalist vertical striations, and bright specular silver crests.
 */
export function createMotherTongueSilverTextures(
  variant: 'fala' | 'mother',
  maxAnisotropy = 4,
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 256;
  const albedo = document.createElement('canvas');
  const bump = document.createElement('canvas');
  const rough = document.createElement('canvas');
  const metal = document.createElement('canvas');
  albedo.width = bump.width = rough.width = metal.width = w;
  albedo.height = bump.height = rough.height = metal.height = h;

  const ctxA = albedo.getContext('2d');
  const ctxB = bump.getContext('2d');
  const ctxR = rough.getContext('2d');
  const ctxM = metal.getContext('2d');

  if (ctxA && ctxB && ctxR && ctxM) {
    // 1. Bright Prata 950 base metal (mirror silver crests with realistic oxidized undertone)
    ctxA.fillStyle = '#eaecf2';
    ctxA.fillRect(0, 0, w, h);
    ctxB.fillStyle = '#d4d4d4';
    ctxB.fillRect(0, 0, w, h);
    ctxR.fillStyle = '#323232'; // ~0.19 roughness on satin-polished base
    ctxR.fillRect(0, 0, w, h);
    ctxM.fillStyle = '#f8f8f8'; // ~0.97 metalness on silver
    ctxM.fillRect(0, 0, w, h);

    // 2. Hand-forged hammered silver facets & bright micro-burnishing
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const sw = 2 + Math.random() * 14;
      const sh = 1 + Math.random() * 5;
      const shade = 205 + Math.floor(Math.random() * 50);
      ctxA.fillStyle = `rgba(${shade},${shade + 1},${shade + 4},0.36)`;
      ctxA.fillRect(x, y, sw, sh);

      const bv = 165 + Math.floor(Math.random() * 88);
      ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxB.fillRect(x, y, sw, sh);

      const rv = 24 + Math.floor(Math.random() * 44);
      ctxR.fillStyle = `rgba(${rv},${rv},${rv},0.38)`;
      ctxR.fillRect(x, y, sw, sh);
    }

    // 3. Vertical carved brutalist silver fissures across the full circumference
    for (let x = 0; x < w; x += 6) {
      const jitter = Math.sin(x * 0.21) * 5;
      const isDeep = x % 18 === 0;
      const alpha = isDeep ? 0.72 : 0.28;

      ctxA.strokeStyle = `rgba(14, 14, 18, ${alpha})`;
      ctxA.lineWidth = isDeep ? 2.5 : 1.1;
      ctxA.beginPath();
      ctxA.moveTo(x + jitter, 0);
      ctxA.lineTo(x - jitter * 0.6, h);
      ctxA.stroke();

      ctxB.strokeStyle = `rgba(18, 18, 18, ${alpha + 0.16})`;
      ctxB.lineWidth = isDeep ? 3.0 : 1.2;
      ctxB.beginPath();
      ctxB.moveTo(x + jitter, 0);
      ctxB.lineTo(x - jitter * 0.6, h);
      ctxB.stroke();

      ctxR.strokeStyle = `rgba(218, 218, 218, ${alpha})`;
      ctxR.lineWidth = isDeep ? 2.8 : 1.2;
      ctxR.beginPath();
      ctxR.moveTo(x + jitter, 0);
      ctxR.lineTo(x - jitter * 0.6, h);
      ctxR.stroke();

      ctxM.strokeStyle = `rgba(65, 65, 65, ${alpha})`;
      ctxM.lineWidth = isDeep ? 2.8 : 1.2;
      ctxM.beginPath();
      ctxM.moveTo(x + jitter, 0);
      ctxM.lineTo(x - jitter * 0.6, h);
      ctxM.stroke();
    }

    // 4. Irregular beaten border edges + mirror-burnished rim catchlights
    for (let x = 0; x < w; x += 12) {
      const notchH = 8 + Math.random() * 16;
      ctxA.fillStyle = 'rgba(14, 14, 19, 0.78)';
      ctxA.fillRect(x, 0, 5, notchH);
      ctxA.fillRect(x + 4, h - notchH, 5, notchH);
      ctxB.fillStyle = 'rgba(16, 16, 16, 0.88)';
      ctxB.fillRect(x, 0, 5, notchH);
      ctxB.fillRect(x + 4, h - notchH, 5, notchH);
      ctxM.fillStyle = 'rgba(70, 70, 70, 0.75)';
      ctxM.fillRect(x, 0, 5, notchH);
      ctxM.fillRect(x + 4, h - notchH, 5, notchH);
    }

    // Bright specular rim bands catching light along upper and lower band edges
    const drawRimCatchlight = (yPos: number) => {
      ctxA.fillStyle = 'rgba(248, 250, 255, 0.72)';
      ctxA.fillRect(0, yPos, w, 7);
      ctxR.fillStyle = '#141414';
      ctxR.fillRect(0, yPos, w, 7);
      ctxM.fillStyle = '#ffffff';
      ctxM.fillRect(0, yPos, w, 7);
    };
    drawRimCatchlight(3);
    drawRimCatchlight(h - 10);

    // 5. Tall raw hand-carved relief lettering proportioned for sleek slim band
    const drawHandCarvedPhrase = (
      text: string,
      centerX: number,
      fontSize: number,
      scaleY: number,
    ) => {
      const renderLayer = (
        ctx: CanvasRenderingContext2D,
        strokeColor: string,
        fillColor: string,
        lineWidth: number,
      ) => {
        ctx.save();
        ctx.translate(centerX, h * 0.52);
        ctx.scale(0.84, scaleY);
        ctx.font = `700 ${fontSize}px "Fraunces", "Playfair Display", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeColor;
        ctx.fillStyle = fillColor;
        ctx.strokeText(text, 0, 0);
        ctx.fillText(text, 0, 0);
        ctx.restore();
      };

      // Deep blackened oxidized trough surrounding mirror-bright Prata 950 letters
      renderLayer(ctxA, '#0a090e', '#f8f9fc', 17);
      renderLayer(ctxB, '#060606', '#ffffff', 17);
      renderLayer(ctxR, '#d8d8d8', '#141414', 17);
      renderLayer(ctxM, '#383838', '#ffffff', 17);
    };

    if (variant === 'fala') {
      drawHandCarvedPhrase('FALA·AMO', w * 0.5, 114, 1.24);
    } else {
      drawHandCarvedPhrase('MOTHER', w * 0.34, 104, 1.18);
      drawHandCarvedPhrase('TONGUE', w * 0.66, 104, 1.18);

      // Dark carved recess bed at u = 0.5 for the 4-claw heart garnet seat
      ctxA.fillStyle = '#09080c';
      ctxA.beginPath();
      ctxA.arc(w * 0.5, h * 0.5, 34, 0, Math.PI * 2);
      ctxA.fill();

      ctxB.fillStyle = '#0e0e0e';
      ctxB.beginPath();
      ctxB.arc(w * 0.5, h * 0.5, 34, 0, Math.PI * 2);
      ctxB.fill();

      ctxR.fillStyle = '#dcdcdc';
      ctxR.beginPath();
      ctxR.arc(w * 0.5, h * 0.5, 34, 0, Math.PI * 2);
      ctxR.fill();

      ctxM.fillStyle = '#3c3c3c';
      ctxM.beginPath();
      ctxM.arc(w * 0.5, h * 0.5, 34, 0, Math.PI * 2);
      ctxM.fill();
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  const metalnessMap = new THREE.CanvasTexture(metal);
  metalnessMap.wrapS = metalnessMap.wrapT = THREE.RepeatWrapping;
  metalnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap, metalnessMap };
}


