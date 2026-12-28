'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PresentationControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { CloseButton, Dialog } from '@/components/ui/Dialog';

function KathKuniModel() {
  const [woodTex, stoneTex] = useTexture([
    '/textures/kathkuni_wood_albedo.jpg',
    '/textures/slate_stone_albedo.jpg',
  ]);

  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(2, 1);

  stoneTex.wrapS = THREE.RepeatWrapping;
  stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.repeat.set(1.5, 1.5);

  const groupRef = useRef<THREE.Group>(null);

  // Subtle continuous ambient hover rotation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    }
  });

  return (
    <group ref={groupRef} scale={[1.1, 1.1, 1.1]}>
      {/* Course 1: Bottom Timber Beams (X-Axis) */}
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[4.2, 0.45, 0.65]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Course 1: Cross Timber Beams (Z-Axis interlocking corner) */}
      <mesh position={[1.75, -1.2, 0]}>
        <boxGeometry args={[0.65, 0.45, 3.2]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[-1.75, -1.2, 0]}>
        <boxGeometry args={[0.65, 0.45, 3.2]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Infill 1: Dry-stacked slate stone masonry core */}
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[2.8, 0.65, 2.0]} />
        <meshStandardMaterial map={stoneTex} roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Course 2: Mid Timber Lap Joint Beams (Z-Axis) */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[4.2, 0.45, 0.65]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[1.75, -0.1, 0]}>
        <boxGeometry args={[0.65, 0.45, 3.2]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[-1.75, -0.1, 0]}>
        <boxGeometry args={[0.65, 0.45, 3.2]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Infill 2: Upper slate stone masonry core */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[2.8, 0.65, 2.0]} />
        <meshStandardMaterial map={stoneTex} roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Course 3: Crown Timber Tie Beam (Cantilevered Balcony Joist) */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[4.8, 0.45, 0.7]} />
        <meshStandardMaterial map={woodTex} roughness={0.7} metalness={0.12} />
      </mesh>
      <mesh position={[1.75, 1.0, 0]}>
        <boxGeometry args={[0.7, 0.45, 3.8]} />
        <meshStandardMaterial map={woodTex} roughness={0.7} metalness={0.12} />
      </mesh>
    </group>
  );
}

function DynamicLighting() {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ pointer }) => {
    if (lightRef.current) {
      // Light follows mouse cursor to cast dynamic shadows over wood & stone textures
      lightRef.current.position.x = pointer.x * 6;
      lightRef.current.position.y = pointer.y * 4 + 2;
      lightRef.current.position.z = 5;
    }
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[-4, 8, 4]} intensity={3.2} color="#fff6e8" />
      <pointLight ref={lightRef} intensity={30} distance={18} color="#ffaa44" />
    </>
  );
}

const FACTS = [
  ['No mortar', 'Courses of dressed stone and hand-hewn cedar are laid dry, so the wall can move with an earthquake and settle again.'],
  ['Deodar', 'The cedar is full of resin. It keeps out rot and damp without paint or sealant.'],
];

export function HeritageSandbox({ onClose }: { onClose: () => void }) {
  return (
    <Dialog label="How a kath-kuni wall holds" kind="full" onClosed={onClose}>
      {(close) => (
        <div className="flex h-full flex-col bg-[radial-gradient(90%_60%_at_50%_40%,#3a2b1c_0%,#14110e_60%,#0a0c0d_100%)] md:flex-row">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-[calc(1rem_+_env(safe-area-inset-top))] md:px-[clamp(3rem,6.5vw,7rem)] md:pt-7">
            <p className="text-[15px] font-medium text-cream">Drag to turn it</p>
            <CloseButton onClick={close} />
          </div>
          <div className="relative min-h-0 flex-1 cursor-grab touch-none active:cursor-grabbing md:order-2">
            <Canvas camera={{ position: [0, 1.5, 7.6], fov: 42 }} dpr={[1, 2]} gl={{ antialias: true }}>
              <Suspense fallback={null}>
                <PresentationControls
                  global
                  snap
                  rotation={[0.3, -0.4, 0]}
                  polar={[-Math.PI / 4, Math.PI / 4]}
                  azimuth={[-Math.PI, Math.PI]}
                >
                  <KathKuniModel />
                </PresentationControls>
              </Suspense>
              <DynamicLighting />
            </Canvas>
          </div>
          <div className="shrink-0 px-6 pb-[calc(1.75rem_+_env(safe-area-inset-bottom))] md:order-1 md:flex md:w-[44%] md:flex-col md:justify-center md:pb-0 md:pl-[clamp(3rem,6.5vw,7rem)]">
            <h2 className="display-3">
              Wood, stone, <em>no nails.</em>
            </h2>
            <dl className="mt-5 space-y-4 md:mt-8 md:max-w-[38ch] md:space-y-6">
              {FACTS.map(([term, text]) => (
                <div key={term}>
                  <dt className="font-semibold text-amber-200">{term}</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-cream/80 md:text-[1.0625rem]">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </Dialog>
  );
}
