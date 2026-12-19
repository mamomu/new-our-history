import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { GraphicsCapability } from './gpuDetect';
import {
  BOKEH_PARTICLES_FRAGMENT,
  BOKEH_PARTICLES_VERTEX,
  HORIZON_WATER_FRAGMENT,
  HORIZON_WATER_VERTEX,
  ROMANTIC_DEW_FRAGMENT,
  ROMANTIC_DEW_VERTEX,
  ROMANTIC_MIST_FRAGMENT,
  ROMANTIC_MIST_VERTEX,
  SKY_DOME_FRAGMENT,
  SKY_DOME_VERTEX,
  SWIPE_TRAIL_FRAGMENT,
  SWIPE_TRAIL_VERTEX,
  createTerrainTextures,
} from './shaders';
import {
  DawnHorizonMonumentModel,
  EmoPairAndTurntableModel,
  HomeOnHorizonModel,
  MessagePrismsModel,
  MotherTongueRingsModel,
  TomorrowHorizonSanctuary,
  TwoPathsAndConstellation,
} from './ProceduralModels';

// Pre-allocated scratch objects for zero-GC render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0.15, -10);
const _scratchColor = new THREE.Color();
const _fogObsidian = new THREE.Color('#08080C');
const _fogWine = new THREE.Color('#140D16');
const _fogWarm = new THREE.Color('#12131C');

interface CameraWaypoint {
  cursor: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

/**
 * 1:1 calibrated chapter-indexed waypoints (cursor 0..15 = STORY_CHAPTERS, 16 = Letter sanctuary).
 * Deliberate left/right split framing keeps 3D sculptures crisp and unobstructed beside editorial copy.
 */
const WAYPOINTS: CameraWaypoint[] = [
  // 0: Prólogo (text left -> paths & horizon biased right)
  { cursor: 0.0, pos: [-0.85, 0.58, 4.6], look: [0.95, 0.12, -10.5], fov: 45 },
  // 1: Dois emos (text left -> 2000s emo busts with side-swept fringes + turntable on right)
  { cursor: 1.0, pos: [-0.08, 0.56, -7.8], look: [0.85, -0.02, -12.0], fov: 40 },
  // 2: Caminhos diferentes (text left -> diverging valley ribbons on right)
  { cursor: 2.0, pos: [-0.55, 0.92, -14.0], look: [0.65, 0.0, -21.0], fov: 45 },
  // 3: Memes e reels (text right -> gallery frames on left)
  { cursor: 3.0, pos: [0.4, 0.92, -16.8], look: [-0.95, 0.2, -22.0], fov: 44 },
  // 4: Amigos, confidentes (text right -> orbiting closer to frames on left)
  { cursor: 4.0, pos: [-0.1, 0.74, -18.2], look: [-1.05, 0.12, -22.0], fov: 43 },
  // 5: O seu cuidado (text left -> stone portal on right)
  { cursor: 5.0, pos: [-0.25, 0.85, -25.5], look: [0.88, 0.2, -32.5], fov: 45 },
  // 6: As mensagens sem resposta (text left -> portal quiet on right)
  { cursor: 6.0, pos: [0.25, 0.95, -27.2], look: [0.95, 0.35, -32.5], fov: 44 },
  // 7: Voltar a caminhar (text left -> dawn shaft through arch on right)
  { cursor: 7.0, pos: [0.5, 0.85, -28.4], look: [1.0, 0.45, -32.5], fov: 43 },
  // 8: Tudo recomeçou (text left -> converging paths framed on right)
  { cursor: 8.0, pos: [-0.65, 0.9, -35.8], look: [0.75, 0.1, -42.5], fov: 44 },
  // 9: A Jéssica que eu descobri (text left -> converging ribbons leading directly toward gleaming rings on right)
  { cursor: 9.0, pos: [-0.25, 0.62, -41.6], look: [1.08, -0.14, -47.3], fov: 39 },
  // 10: Quero ser seu marido (text left -> Mother Tongue Prata 950 & Zircônia Granada macro showcase on right)
  { cursor: 10.0, pos: [0.36, 0.3, -45.3], look: [1.46, -0.12, -47.92], fov: 30 },
  // 11: Você, eu e a Lilica (text right -> home on left)
  { cursor: 11.0, pos: [0.6, 1.05, -51.4], look: [-0.95, 0.45, -58.0], fov: 43 },
  // 12: A nossa pequena (text right -> hearth & 4-star constellation on left)
  { cursor: 12.0, pos: [0.25, 1.2, -52.8], look: [-1.05, 0.95, -58.0], fov: 44 },
  // 13: Um amor com paz (text left -> pier & dawn ring framed on right)
  { cursor: 13.0, pos: [-1.35, 0.95, -65.5], look: [0.75, 0.48, -79.0], fov: 45 },
  // 14: Obrigado, meu Deus (text left -> pier & rising spiral on right)
  { cursor: 14.0, pos: [-1.05, 1.15, -69.0], look: [0.65, 0.85, -79.5], fov: 46 },
  // 15: Eu escolheria você outra vez (text left -> Sanctuary Altar Rings + Dawn Ring framed on right)
  { cursor: 15.0, pos: [-0.82, 0.82, -73.4], look: [0.35, 0.34, -80.1], fov: 41 },
  // 16: A Carta (centered dawn ring behind full letter)
  { cursor: 16.0, pos: [0.0, 1.48, -73.0], look: [0.0, 1.25, -81.0], fov: 48 },
];

function sampleWaypoint(cursor: number, isCompact: boolean): {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
} {
  const clamped = THREE.MathUtils.clamp(cursor, 0, 16);
  let i = 0;
  while (i < WAYPOINTS.length - 2 && clamped > WAYPOINTS[i + 1].cursor) {
    i++;
  }
  const a = WAYPOINTS[i];
  const b = WAYPOINTS[i + 1];
  const span = Math.max(0.0001, b.cursor - a.cursor);
  const localT = THREE.MathUtils.smoothstep((clamped - a.cursor) / span, 0, 1);

  // On portrait phones, gently center X and shift look-Y down slightly so 3D sculptures sit cleanly in upper 48%
  const xScale = isCompact ? 0.28 : 1.0;
  const lookXScale = isCompact ? 0.28 : 1.0;
  const zBack = isCompact ? 1.75 : 0.0;
  const lookYShift = isCompact ? -0.34 : 0.0;

  _targetCamPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], localT) * xScale,
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], localT) + (isCompact ? 0.16 : 0),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], localT) + zBack,
  );
  _targetLookAt.set(
    THREE.MathUtils.lerp(a.look[0], b.look[0], localT) * lookXScale,
    THREE.MathUtils.lerp(a.look[1], b.look[1], localT) + lookYShift,
    THREE.MathUtils.lerp(a.look[2], b.look[2], localT),
  );
  const fov = THREE.MathUtils.lerp(a.fov, b.fov, localT) + (isCompact ? 7 : 0);
  return { pos: _targetCamPos, look: _targetLookAt, fov };
}

const StudioEnvironmentSetup: React.FC<{ enableRectLights: boolean }> = ({
  enableRectLights,
}) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    if (enableRectLights) {
      RectAreaLightUniformsLib.init();
    }

    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();

    // Add HDR emissive jewelry studio light strips so curved silver shanks & garnet facets
    // reflect crisp high-contrast specular ribbons across both hardware and software WebGL.
    const stripGeo = new THREE.PlaneGeometry(8, 2.2);
    const coolStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.8, 5.0, 5.4),
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const warmStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.8, 3.0, 2.1),
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const garnetAccentMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.4, 0.35, 0.55),
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    const coolTop = new THREE.Mesh(stripGeo, coolStripMat);
    coolTop.position.set(-4, 7.5, 6);
    coolTop.lookAt(0, 0, 0);

    const warmSide = new THREE.Mesh(stripGeo, warmStripMat);
    warmSide.position.set(7.5, 4.2, 5.5);
    warmSide.lookAt(0, 0, 0);

    const frontKey = new THREE.Mesh(stripGeo, coolStripMat);
    frontKey.position.set(0.5, 3.5, 9.5);
    frontKey.lookAt(0, 0, 0);

    const garnetRim = new THREE.Mesh(stripGeo, garnetAccentMat);
    garnetRim.position.set(-7.5, 2.5, -4);
    garnetRim.lookAt(0, 0, 0);

    roomEnv.add(coolTop, warmSide, frontKey, garnetRim);

    const envTarget = pmremGenerator.fromScene(roomEnv, 0.03);
    scene.environment = envTarget.texture;

    stripGeo.dispose();
    coolStripMat.dispose();
    warmStripMat.dispose();
    garnetAccentMat.dispose();
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene, enableRectLights]);

  return null;
};

const AtmosphericParticles: React.FC<{
  particleCount: number;
  dustCount: number;
  pixelRatio: number;
  reducedMotion: boolean;
  slideTrailRef?: React.MutableRefObject<{ impulse: number; dir: number }>;
  trailStateRef: React.MutableRefObject<{ intensity: number; dir: number }>;
}> = ({ particleCount, dustCount, pixelRatio, reducedMotion, slideTrailRef, trailStateRef }) => {
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const mistMatRef = useRef<THREE.ShaderMaterial>(null);
  const dewMatRef = useRef<THREE.ShaderMaterial>(null);
  const trailMatRef = useRef<THREE.ShaderMaterial>(null);
  const trailGroupRef = useRef<THREE.Group>(null);
  const dampedTrailRef = useRef(0);
  const dampedDirRef = useRef(1);

  const { starGeo, dustGeo, mistGeo, dewGeo, trailWakeGeo } = useMemo(() => {
    const buildCloud = (count: number, zSpan: number, spreadXY: number, baseScale: number) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const scales = new Float32Array(count);
      const phases = new Float32Array(count);
      const colors = new Float32Array(count * 3);

      const palette = [
        new THREE.Color('#F0ECE7'),
        new THREE.Color('#C3A77A'),
        new THREE.Color('#A87982'),
      ];

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * spreadXY;
        positions[i * 3 + 1] = (Math.random() - 0.35) * (spreadXY * 0.55);
        positions[i * 3 + 2] = 6 - Math.random() * zSpan;

        scales[i] = baseScale * (0.45 + Math.random() * 1.15);
        phases[i] = Math.random() * Math.PI * 2;

        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      return geo;
    };

    // Encounter pockets positioned behind each romantic meeting, reunion & vow centerpiece
    const encounterPockets: Array<{ x: number; y: number; z: number; rx: number; ry: number; rz: number }> = [
      { x: 1.15, y: 0.25, z: -14.2, rx: 5.2, ry: 2.8, rz: 4.5 },  // Dois Emos (primeiro encontro)
      { x: -1.15, y: 0.45, z: -24.2, rx: 5.0, ry: 2.8, rz: 4.5 }, // Memes & Confidentes
      { x: 1.1, y: 0.55, z: -34.8, rx: 5.2, ry: 3.0, rz: 4.5 },   // O Cuidado & Portal
      { x: 0.65, y: 0.25, z: -43.0, rx: 4.6, ry: 2.5, rz: 4.2 },  // Reencontro & Caminhos
      { x: 1.15, y: 0.15, z: -50.2, rx: 4.4, ry: 2.3, rz: 4.0 },  // Alianças Mother Tongue
      { x: -1.0, y: 0.55, z: -60.5, rx: 5.4, ry: 2.8, rz: 4.8 },  // Família & Lar
      { x: 0.2, y: 0.75, z: -81.2, rx: 6.4, ry: 3.2, rz: 6.2 },   // Píer & O Nosso Amanhã
    ];

    const seeded = (seed: number) => {
      const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    const buildEncounterLayer = (perPocket: number, isMist: boolean) => {
      const total = encounterPockets.length * perPocket;
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(total * 3);
      const scales = new Float32Array(total);
      const phases = new Float32Array(total);
      const colors = new Float32Array(total * 3);

      const mistPalette = [
        new THREE.Color('#D9D1CC'), // soft pearl mist
        new THREE.Color('#B98B96'), // dusty rose dew veil
        new THREE.Color('#C9B08A'), // warm dawn champagne haze
      ];
      const dewPalette = [
        new THREE.Color('#F5EFEA'), // dewdrop silver-pearl
        new THREE.Color('#E3C396'), // warm candlelight gold
        new THREE.Color('#CFA1AC'), // romantic rose-quartz tint
      ];

      let cursor = 0;
      encounterPockets.forEach((pocket, pIdx) => {
        for (let j = 0; j < perPocket; j++) {
          const seedBase = (pIdx + 1) * 97 + j * 13 + (isMist ? 1 : 5000);
          const u1 = seeded(seedBase);
          const u2 = seeded(seedBase + 1);
          const u3 = seeded(seedBase + 2);
          const u4 = seeded(seedBase + 3);

          // Bias laterally/upward slightly behind each encounter focal area
          const angle = u1 * Math.PI * 2;
          const radial = 0.25 + Math.sqrt(u2) * 0.75;
          positions[cursor * 3] = pocket.x + Math.cos(angle) * pocket.rx * radial;
          positions[cursor * 3 + 1] = pocket.y + (u3 - 0.42) * pocket.ry * (isMist ? 1.0 : 1.15);
          positions[cursor * 3 + 2] = pocket.z - u4 * pocket.rz;

          scales[cursor] = isMist ? 0.95 + u2 * 1.1 : 0.7 + u3 * 1.05;
          phases[cursor] = u1 * Math.PI * 2;

          const pal = isMist ? mistPalette : dewPalette;
          const c = pal[(pIdx + j) % pal.length];
          colors[cursor * 3] = c.r;
          colors[cursor * 3 + 1] = c.g;
          colors[cursor * 3 + 2] = c.b;
          cursor++;
        }
      });

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      return geo;
    };

    const buildSwipeWakeCloud = (count: number) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const scales = new Float32Array(count);
      const phases = new Float32Array(count);
      const colors = new Float32Array(count * 3);
      const palette = [
        new THREE.Color('#FAF3EA'),
        new THREE.Color('#DFBF8F'),
        new THREE.Color('#D5A4B0'),
      ];

      for (let i = 0; i < count; i++) {
        const u1 = seeded(i * 31 + 7001);
        const u2 = seeded(i * 31 + 7002);
        const u3 = seeded(i * 31 + 7003);
        positions[i * 3] = (u1 - 0.5) * 12.0;
        positions[i * 3 + 1] = (u2 - 0.42) * 3.8;
        positions[i * 3 + 2] = -7.5 - u3 * 9.5;
        scales[i] = 0.75 + u2 * 1.15;
        phases[i] = u1 * Math.PI * 2;
        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      return geo;
    };

    return {
      starGeo: buildCloud(particleCount, 100, 38, 1.0),
      dustGeo: buildCloud(dustCount, 90, 16, 1.85),
      mistGeo: buildEncounterLayer(14, true),
      dewGeo: buildEncounterLayer(26, false),
      trailWakeGeo: buildSwipeWakeCloud(72),
    };
  }, [particleCount, dustCount]);

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uDriftSpeed: { value: 0.35 },
      uOpacity: { value: 0.72 },
    }),
    [pixelRatio],
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uDriftSpeed: { value: 0.8 },
      uOpacity: { value: 0.28 },
    }),
    [pixelRatio],
  );

  const mistUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 0.024 },
      uTrail: { value: 0 },
      uTrailDir: { value: 1 },
    }),
    [pixelRatio],
  );

  const dewUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 0.28 },
      uTrail: { value: 0 },
      uTrailDir: { value: 1 },
    }),
    [pixelRatio],
  );

  const trailUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uTrail: { value: 0 },
      uTrailDir: { value: 1 },
    }),
    [pixelRatio],
  );

  useEffect(() => {
    return () => {
      starGeo.dispose();
      dustGeo.dispose();
      mistGeo.dispose();
      dewGeo.dispose();
      trailWakeGeo.dispose();
    };
  }, [starGeo, dustGeo, mistGeo, dewGeo, trailWakeGeo]);

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    let targetTrail = 0;
    let targetDir = trailStateRef.current.dir;
    if (!reducedMotion && slideTrailRef && slideTrailRef.current.impulse > 0.001) {
      targetTrail = Math.min(1, slideTrailRef.current.impulse);
      targetDir = slideTrailRef.current.dir;
      slideTrailRef.current.impulse = THREE.MathUtils.damp(
        slideTrailRef.current.impulse,
        0,
        2.9,
        dt,
      );
    }

    const rate = targetTrail > dampedTrailRef.current ? 11.0 : 2.6;
    dampedTrailRef.current = reducedMotion
      ? 0
      : THREE.MathUtils.damp(dampedTrailRef.current, targetTrail, rate, dt);
    dampedDirRef.current = THREE.MathUtils.damp(dampedDirRef.current, targetDir, 7.0, dt);

    const trailVal = dampedTrailRef.current;
    const dirVal = dampedDirRef.current;

    if (trailGroupRef.current) {
      trailGroupRef.current.position.set(
        camera.position.x,
        camera.position.y * 0.35,
        camera.position.z,
      );
    }

    if (starMatRef.current) starMatRef.current.uniforms.uTime.value = t;
    if (dustMatRef.current) dustMatRef.current.uniforms.uTime.value = t;
    if (mistMatRef.current) {
      mistMatRef.current.uniforms.uTime.value = t;
      mistMatRef.current.uniforms.uTrail.value = trailVal;
      mistMatRef.current.uniforms.uTrailDir.value = dirVal;
    }
    if (dewMatRef.current) {
      dewMatRef.current.uniforms.uTime.value = t;
      dewMatRef.current.uniforms.uTrail.value = trailVal;
      dewMatRef.current.uniforms.uTrailDir.value = dirVal;
    }
    if (trailMatRef.current) {
      trailMatRef.current.uniforms.uTime.value = t;
      trailMatRef.current.uniforms.uTrail.value = trailVal;
      trailMatRef.current.uniforms.uTrailDir.value = dirVal;
    }
  });

  return (
    <group>
      <points geometry={starGeo} frustumCulled={false}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={BOKEH_PARTICLES_VERTEX}
          fragmentShader={BOKEH_PARTICLES_FRAGMENT}
          uniforms={starUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <points geometry={dustGeo} frustumCulled={false}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={BOKEH_PARTICLES_VERTEX}
          fragmentShader={BOKEH_PARTICLES_FRAGMENT}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* Subtle floating romantic mist veils in encounter backgrounds */}
      <points geometry={mistGeo} frustumCulled={false} renderOrder={-1}>
        <shaderMaterial
          ref={mistMatRef}
          vertexShader={ROMANTIC_MIST_VERTEX}
          fragmentShader={ROMANTIC_MIST_FRAGMENT}
          uniforms={mistUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* Delicate suspended romantic dewdrop motes drifting in encounter backgrounds */}
      <points geometry={dewGeo} frustumCulled={false}>
        <shaderMaterial
          ref={dewMatRef}
          vertexShader={ROMANTIC_DEW_VERTEX}
          fragmentShader={ROMANTIC_DEW_FRAGMENT}
          uniforms={dewUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* Soft luminous stardust wake during mobile chapter slides */}
      <group ref={trailGroupRef}>
        <points geometry={trailWakeGeo} frustumCulled={false}>
          <shaderMaterial
            ref={trailMatRef}
            vertexShader={SWIPE_TRAIL_VERTEX}
            fragmentShader={SWIPE_TRAIL_FRAGMENT}
            uniforms={trailUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
};

const TerrainAndHorizon: React.FC<{
  sceneCursorRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}> = ({ sceneCursorRef, reducedMotion }) => {
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();

  const { terrainGeo, terrainTex } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const tex = createTerrainTextures(maxAniso);

    // Terrain spans z: +8 to -66 (ending cleanly where horizon water begins)
    const geo = new THREE.PlaneGeometry(76, 74, 72, 72);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const valley = Math.min(1, Math.abs(x) / 8.5);
      // Taper ridges gently near the shoreline (local z near -37)
      const shoreFade = 1 - THREE.MathUtils.smoothstep(-z, 26, 37);
      const ridge =
        (Math.sin(x * 0.22 + z * 0.14) * 1.25 +
          Math.cos(x * 0.45 - z * 0.2) * 0.55) *
        valley *
        shoreFade;
      pos.setY(i, ridge - 1.38);
    }
    geo.computeVertexNormals();
    return { terrainGeo: geo, terrainTex: tex };
  }, [gl]);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarmth: { value: 0.8 },
      uOpacity: { value: 0.85 },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainTex.map.dispose();
      terrainTex.bumpMap.dispose();
    };
  }, [terrainGeo, terrainTex]);

  useFrame(({ clock }) => {
    const p = THREE.MathUtils.clamp(sceneCursorRef.current / 16, 0, 1);
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
      waterMatRef.current.uniforms.uWarmth.value = THREE.MathUtils.smoothstep(p, 0.45, 0.95);
      waterMatRef.current.uniforms.uOpacity.value = 0.25 + 0.65 * THREE.MathUtils.smoothstep(p, 0.68, 0.9);
    }
  });

  return (
    <group>
      {/* Valley floor (+8 to -66) */}
      <mesh geometry={terrainGeo} position={[0, -0.02, -29]} receiveShadow>
        <meshStandardMaterial
          map={terrainTex.map}
          bumpMap={terrainTex.bumpMap}
          bumpScale={0.05}
          roughness={0.94}
          metalness={0.04}
        />
      </mesh>

      {/* Horizon reflective water (-66 to -110, cleanly separated from terrain & stones) */}
      <mesh position={[0, -1.24, -88]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[86, 44, 48, 32]} />
        <shaderMaterial
          ref={waterMatRef}
          vertexShader={HORIZON_WATER_VERTEX}
          fragmentShader={HORIZON_WATER_FRAGMENT}
          uniforms={waterUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

interface InnerSceneProps {
  sceneCursorRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  cinemaPreviewRef: React.MutableRefObject<boolean>;
  slideTrailRef?: React.MutableRefObject<{ impulse: number; dir: number }>;
  capability: GraphicsCapability;
  reducedMotion: boolean;
}

const InnerCinematicWorld: React.FC<InnerSceneProps> = ({
  sceneCursorRef,
  pointerRef,
  cinemaPreviewRef,
  slideTrailRef,
  capability,
  reducedMotion,
}) => {
  const { camera, scene } = useThree();
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const skyMeshRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const dampedCursorRef = useRef(0);
  const trailStateRef = useRef({ intensity: 0, dir: 1 });
  const cinemaAngleRef = useRef(0);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarmth: { value: 0 },
      uHorizonGlow: { value: 0.25 },
      uAccentColor: { value: new THREE.Color('#542A39') },
    }),
    [],
  );

  useEffect(() => {
    scene.fog = new THREE.FogExp2('#09090B', 0.024);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    const targetCursor = sceneCursorRef.current;
    dampedCursorRef.current = reducedMotion
      ? targetCursor
      : THREE.MathUtils.damp(dampedCursorRef.current, targetCursor, 5.4, dt);

    const cursor = dampedCursorRef.current;
    const p = THREE.MathUtils.clamp(cursor / 16, 0, 1);

    const warmth = THREE.MathUtils.smoothstep(p, 0.24, 0.9);
    const horizonGlow =
      0.22 +
      THREE.MathUtils.smoothstep(p, 0.35, 0.56) * 0.35 +
      THREE.MathUtils.smoothstep(p, 0.72, 0.94) * 0.45;

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = t;
      skyMatRef.current.uniforms.uWarmth.value = warmth;
      skyMatRef.current.uniforms.uHorizonGlow.value = horizonGlow;
      _scratchColor.set('#542A39').lerp(_fogWarm.set('#C3A77A'), warmth);
      skyMatRef.current.uniforms.uAccentColor.value.copy(_scratchColor);
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_fogObsidian).lerp(_fogWine, THREE.MathUtils.smoothstep(p, 0.14, 0.5));
      if (p > 0.5) {
        scene.fog.color.lerp(
          _fogWarm,
          THREE.MathUtils.smoothstep(p, 0.5, 0.92),
        );
      }
      scene.fog.density = THREE.MathUtils.lerp(0.025, 0.013, warmth);
    }

    if (keyLightRef.current) {
      keyLightRef.current.color
        .set('#e8ebf5')
        .lerp(_scratchColor.set('#ffe4be'), warmth);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(1.85, 2.5, warmth);
    }

    const wp = sampleWaypoint(cursor, capability.isCompactViewport);

    if (cinemaPreviewRef.current && !reducedMotion) {
      cinemaAngleRef.current += dt * 0.45;
    } else {
      cinemaAngleRef.current = THREE.MathUtils.damp(cinemaAngleRef.current, 0, 3.0, dt);
    }

    const orbitOffsetX =
      cinemaPreviewRef.current && !reducedMotion ? Math.sin(cinemaAngleRef.current) * 0.9 : 0;
    const parallaxX = reducedMotion ? 0 : pointerRef.current.x * 0.38;
    const parallaxY = reducedMotion ? 0 : pointerRef.current.y * 0.24;

    const goalX = wp.pos.x + parallaxX + orbitOffsetX;
    const goalY = wp.pos.y + parallaxY;
    const goalZ = wp.pos.z;

    if (reducedMotion) {
      camera.position.set(goalX, goalY, goalZ);
      _currentLookAt.copy(wp.look);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, goalX, 4.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, goalY, 4.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, goalZ, 4.8, dt);
      _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, wp.look.x, 4.8, dt);
      _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, wp.look.y, 4.8, dt);
      _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, wp.look.z, 4.8, dt);
    }

    camera.lookAt(_currentLookAt);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - wp.fov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, wp.fov, 4.2, dt);
        camera.updateProjectionMatrix();
      }
    }

    if (skyMeshRef.current) {
      skyMeshRef.current.position.copy(camera.position);
    }
  });

  return (
    <>
      <StudioEnvironmentSetup enableRectLights={!capability.isSoftwareGl} />

      <hemisphereLight args={['#a8b4ce', '#0d0e14', 0.78]} />
      <directionalLight
        ref={keyLightRef}
        position={[8, 12, 6]}
        intensity={1.95}
        castShadow={capability.enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-7, 4, -16]} color="#b46b7c" intensity={0.95} />

      <mesh ref={skyMeshRef} scale={125}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_DOME_VERTEX}
          fragmentShader={SKY_DOME_FRAGMENT}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <AtmosphericParticles
        particleCount={capability.particleCount}
        dustCount={capability.dustCount}
        pixelRatio={capability.maxDpr}
        reducedMotion={reducedMotion}
        slideTrailRef={slideTrailRef}
        trailStateRef={trailStateRef}
      />

      <TwoPathsAndConstellation
        sceneCursorRef={dampedCursorRef}
        reducedMotion={reducedMotion}
      />

      <TerrainAndHorizon
        sceneCursorRef={dampedCursorRef}
        reducedMotion={reducedMotion}
      />

      {/* CENA 01 (Cap 01): Dois Emos with 3D Swept Fringes & Walnut Turntable */}
      <EmoPairAndTurntableModel
        position={[1.55, -0.95, -12.0]}
        reducedMotion={reducedMotion}
      />

      {/* CENA 01b (Caps 03–04): Gallery Brass & Smoked-Glass Memory Frames */}
      <MessagePrismsModel
        position={[-1.5, -0.35, -22.0]}
        reducedMotion={reducedMotion}
      />

      {/* CENA 02 (Caps 05–07): Stone Sanctuary Portal & Volumetric Dawn Shaft */}
      <DawnHorizonMonumentModel
        position={[1.35, -0.95, -32.5]}
        reducedMotion={reducedMotion}
      />

      {/* CENA 04 (Cap 10): Authentic Mother Tongue Prata 950 & Zircônia Granada Rings on Quartz */}
      <MotherTongueRingsModel
        position={[1.5, -1.14, -48.0]}
        reducedMotion={reducedMotion}
        enableRectLights={!capability.isSoftwareGl}
      />

      {/* CENA 05 (Caps 11–12): Contemporary Glass-and-Timber Home & Linen Wind Curtain */}
      <HomeOnHorizonModel
        position={[-1.4, -0.98, -58.0]}
        reducedMotion={reducedMotion}
      />

      {/* CENA 06 & 07 FINALE (Caps 13–16): Sanctuary Pier, Rings Altar, Intertwined Ascending Ribbons & Dawn Ring */}
      <TomorrowHorizonSanctuary
        position={[0.0, -1.22, -79.0]}
        reducedMotion={reducedMotion}
        enableRectLights={!capability.isSoftwareGl}
      />
    </>
  );
};

export interface CinematicStageProps {
  sceneCursorRef: React.MutableRefObject<number>;
  cinemaPreviewRef: React.MutableRefObject<boolean>;
  slideTrailRef?: React.MutableRefObject<{ impulse: number; dir: number }>;
  capability: GraphicsCapability;
  reducedMotion: boolean;
}

export const CinematicStage: React.FC<CinematicStageProps> = ({
  sceneCursorRef,
  cinemaPreviewRef,
  slideTrailRef,
  capability,
  reducedMotion,
}) => {
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  if (!capability.webglSupported || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 65% 35%, rgba(84, 42, 57, 0.42) 0%, rgba(168, 121, 130, 0.14) 45%, #09090B 100%)',
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        dpr={[1, capability.maxDpr]}
        shadows={capability.enableShadows}
        camera={{ position: [0, 0.55, 4.5], fov: 46, near: 0.1, far: 260 }}
        gl={{
          antialias: !capability.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={['#09090B']} />
        <InnerCinematicWorld
          sceneCursorRef={sceneCursorRef}
          pointerRef={pointerRef}
          cinemaPreviewRef={cinemaPreviewRef}
          slideTrailRef={slideTrailRef}
          capability={capability}
          reducedMotion={reducedMotion}
        />
      </Canvas>

      {/* Subtle edge vignette keeping the 3D scene bright & unclouded */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 96% 90% at 52% 48%, rgba(8,8,12,0) 56%, rgba(8,8,12,0.44) 100%)',
        }}
      />
    </div>
  );
};
