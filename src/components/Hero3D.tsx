"use client";
// Objet 3D interactif du hero (react-three-fiber) : réagit au pointeur, couleurs = thème actif.
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";

const css = (v: string) => `rgb(${getComputedStyle(document.documentElement).getPropertyValue(v).trim().split(" ").join(",")})`;

function Core({ a, b, still }: { a: string; b: string; still: boolean }) {
  const g = useRef<Group>(null), o = useRef<Group>(null);
  useFrame((s, dt) => {
    if (!g.current || !o.current) return;
    if (!still) { g.current.rotation.y += dt * 0.3; o.current.rotation.z += dt * 0.6; }
    g.current.rotation.x += (s.pointer.y * 0.5 - g.current.rotation.x) * 0.05;
    g.current.position.x += (s.pointer.x * 0.4 - g.current.position.x) * 0.05;
  });
  return (
    <group ref={g}>
      <mesh><icosahedronGeometry args={[1.5, 1]} /><meshBasicMaterial color={a} wireframe transparent opacity={0.55} /></mesh>
      <mesh><icosahedronGeometry args={[0.9, 0]} /><meshStandardMaterial color={b} metalness={0.9} roughness={0.25} flatShading /></mesh>
      <group ref={o}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2.094) * 2.1, Math.sin(i * 2.094) * 2.1, 0]}><sphereGeometry args={[0.09, 16, 16]} /><meshBasicMaterial color={a} /></mesh>
        ))}
      </group>
    </group>
  );
}

export default function Hero3D() {
  const [c, setC] = useState<{ a: string; b: string } | null>(null);
  const [still, setStill] = useState(false);
  useEffect(() => { setC({ a: css("--a"), b: css("--b") }); setStill(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  if (!c) return null;
  return (
    <div aria-hidden="true" className="h-full w-full">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 3, 4]} intensity={2} />
        <Core a={c.a} b={c.b} still={still} />
      </Canvas>
    </div>
  );
}
