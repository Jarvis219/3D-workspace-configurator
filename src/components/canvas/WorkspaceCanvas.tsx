import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, GizmoHelper, GizmoViewport, Grid, OrbitControls, SoftShadows } from '@react-three/drei';
import { Bloom, EffectComposer, SMAA, SSAO, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import Room from './Room';
import ConfigurableItem from './ConfigurableItem';

/**
 * `postprocessing`'s EffectComposer permanently sets `renderer.autoClear = false`
 * when it mounts. Drei's <ContactShadows> uses `gl.render()` into its own
 * renderTarget and *expects* autoClear=true — otherwise the shadow target
 * accumulates across frames and old shadows ghost behind moving objects.
 * This component re-asserts autoClear=true once per frame, before any other
 * useFrame callbacks run. EffectComposer still saves/restores its own value
 * around its render pass, so this is safe.
 */
function EnsureAutoClear() {
  useFrame(({ gl }) => {
    if (!gl.autoClear) gl.autoClear = true;
  }, -10);
  return null;
}

export default function WorkspaceCanvas() {
  const items = useWorkspaceStore((s) => s.items);
  const showGrid = useWorkspaceStore((s) => s.showGrid);
  const showShadows = useWorkspaceStore((s) => s.showShadows);
  const env = useWorkspaceStore((s) => s.environment);
  const select = useWorkspaceStore((s) => s.select);
  const glRef = useRef<THREE.WebGLRenderer>();

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4, 3.5, 5], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        glRef.current = gl;
        (window as unknown as { __wsRenderer: THREE.WebGLRenderer }).__wsRenderer = gl;
      }}
      onPointerMissed={() => select(null)}
    >
      <EnsureAutoClear />
      <color attach="background" args={['#0f1115']} />
      <fog attach="fog" args={['#0f1115', 18, 35]} />

      {showShadows && <SoftShadows size={25} samples={16} focus={0.5} />}

      <Suspense fallback={null}>
        <Environment preset={env.preset} background={false} environmentIntensity={env.intensity} />
      </Suspense>

      {/* Key light */}
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.1}
        castShadow={showShadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0001}
        shadow-normalBias={0.04}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
      />
      {/* Rim light (cooler tone from the back) */}
      <directionalLight position={[-4, 6, -5]} intensity={0.35} color="#aac8ff" />
      {/* Fill */}
      <hemisphereLight args={['#bcd4ff', '#3a2a1a', 0.35]} />
      <ambientLight intensity={0.2} />

      <Room />

      {items.map((item) => (
        <ConfigurableItem key={item.idInScene} item={item} />
      ))}

      {showShadows && (
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={20} blur={2.5} far={4} resolution={1024} color="#000" />
      )}

      {showGrid && (
        <Grid
          args={[30, 30]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#2a2f3a"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#3a4555"
          fadeDistance={25}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid
          position={[0, 0.002, 0]}
        />
      )}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={1.5}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2 - 0.02}
        target={[0, 0.6, 0]}
      />

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#ff5366', '#5cff7e', '#5c8cff']} labelColor="white" />
      </GizmoHelper>

      <EffectComposer multisampling={0} enableNormalPass>
        <SSAO
          blendFunction={BlendFunction.MULTIPLY}
          samples={16}
          rings={4}
          radius={0.08}
          intensity={28}
          luminanceInfluence={0.5}
          worldDistanceThreshold={1}
          worldDistanceFalloff={0.5}
          worldProximityThreshold={0.4}
          worldProximityFalloff={0.2}
        />
        <Bloom intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
        <Vignette eskil={false} offset={0.2} darkness={0.6} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
