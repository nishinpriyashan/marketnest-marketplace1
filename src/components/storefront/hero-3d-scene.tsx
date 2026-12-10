"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import type * as THREE from "three";

function ProductComposition() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const targetX = (state.pointer.y * Math.PI) / 16;
    const targetY = (state.pointer.x * Math.PI) / 10;
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.05;
    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.05;
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      {/* 1. Centerpiece: Flagship Electric-Blue Wireless Earbuds Pod */}
      <Float speed={2} rotationIntensity={0.35} floatIntensity={0.55}>
        <group position={[0.15, 0.15, 0.4]} rotation={[0.22, -0.45, 0.08]}>
          {/* Lower Charging Case */}
          <RoundedBox args={[1.65, 0.92, 0.88]} radius={0.32} smoothness={6}>
            <meshPhysicalMaterial
              color="#2563eb"
              roughness={0.22}
              metalness={0.18}
              clearcoat={0.9}
              clearcoatRoughness={0.12}
            />
          </RoundedBox>
          {/* Open Lid */}
          <RoundedBox
            args={[1.62, 0.52, 0.84]}
            radius={0.28}
            smoothness={6}
            position={[0, 0.72, -0.32]}
            rotation={[-0.78, 0, 0]}
          >
            <meshPhysicalMaterial
              color="#3b82f6"
              roughness={0.2}
              metalness={0.15}
              clearcoat={0.95}
              clearcoatRoughness={0.1}
            />
          </RoundedBox>
          {/* Left & Right Earbuds */}
          <mesh position={[-0.36, 0.46, 0.08]}>
            <cylinderGeometry args={[0.22, 0.24, 0.34, 24]} />
            <meshPhysicalMaterial
              color="#60a5fa"
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0.36, 0.46, 0.08]}>
            <cylinderGeometry args={[0.22, 0.24, 0.34, 24]} />
            <meshPhysicalMaterial
              color="#60a5fa"
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>
          {/* Status LED */}
          <mesh position={[0, 0.1, 0.45]}>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshBasicMaterial color="#93c5fd" />
          </mesh>
        </group>
      </Float>

      {/* 2. Floating ProMax Titanium Smartphone */}
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
        <group position={[-1.45, 0.35, -0.35]} rotation={[0.15, 0.42, -0.14]}>
          <RoundedBox args={[0.92, 1.85, 0.1]} radius={0.12} smoothness={4}>
            <meshStandardMaterial
              color="#1e293b"
              metalness={0.85}
              roughness={0.2}
            />
          </RoundedBox>
          {/* Glowing OLED Display */}
          <RoundedBox
            args={[0.84, 1.75, 0.02]}
            radius={0.09}
            smoothness={4}
            position={[0, 0, 0.05]}
          >
            <meshStandardMaterial
              color="#0f172a"
              emissive="#1d4ed8"
              emissiveIntensity={0.45}
              roughness={0.1}
            />
          </RoundedBox>
          {/* Accent Orange Camera Ring */}
          <mesh position={[0.2, 0.62, -0.06]}>
            <torusGeometry args={[0.11, 0.025, 16, 32]} />
            <meshStandardMaterial color="#ff8a00" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      </Float>

      {/* 3. Floating Smartwatch Chrono */}
      <Float speed={2.4} rotationIntensity={0.4} floatIntensity={0.6}>
        <group position={[1.65, -0.3, -0.1]} rotation={[-0.2, -0.5, 0.18]}>
          <RoundedBox args={[0.68, 0.82, 0.16]} radius={0.18} smoothness={4}>
            <meshStandardMaterial
              color="#0f172a"
              metalness={0.8}
              roughness={0.22}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.56, 0.68, 0.03]}
            radius={0.14}
            smoothness={4}
            position={[0, 0, 0.08]}
          >
            <meshStandardMaterial
              color="#111827"
              emissive="#ff8a00"
              emissiveIntensity={0.55}
            />
          </RoundedBox>
          {/* Watch Band */}
          <RoundedBox
            args={[0.38, 1.45, 0.07]}
            radius={0.03}
            position={[0, 0, -0.02]}
          >
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </RoundedBox>
        </group>
      </Float>

      <Sparkles
        count={45}
        scale={[6, 3.5, 3]}
        size={1.6}
        speed={0.3}
        opacity={0.45}
        color="#93c5fd"
      />
      <ContactShadows
        position={[0, -1.35, 0]}
        opacity={0.45}
        scale={8}
        blur={2.4}
        far={3}
        color="#020617"
      />
    </group>
  );
}

export default function Hero3DScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 4.6], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={1.2} color="#3b82f6" />
      <pointLight position={[3, 2, -2]} intensity={0.9} color="#ff8a00" />
      <Environment preset="city" />
      <ProductComposition />
    </Canvas>
  );
}
