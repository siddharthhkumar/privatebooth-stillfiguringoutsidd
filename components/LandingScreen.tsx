"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, MeshDistortMaterial, Text } from "@react-three/drei";
import * as THREE from "three";

const TICKERS = [
  "your body is not a before photo",
  "beauty was never one thing",
  "you are allowed to take up space",
  "no version of you needs fixing",
  "this moment is already enough",
  "all bodies are beautiful",
];

function MinimalFlower({ color = "#ffffff", centerColor = "#ffcc66", size = 1, ...props }: any) {
  const petals = 6;
  return (
    <group scale={size} {...props}>
      {/* Center */}
      <mesh position={[0, 0, 0.1]} scale={[1, 1, 0.3]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color={centerColor} roughness={0.6} />
      </mesh>
      {/* Petals */}
      {Array.from({ length: petals }).map((_, i) => {
        const angle = (i / petals) * Math.PI * 2;
        const radius = 0.5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        return (
          <mesh key={i} position={[x, y, 0]} rotation={[0, 0, angle + Math.PI / 2]} scale={[1.4, 1, 0.4]}>
            <sphereGeometry args={[0.3, 32, 32]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

function InteractiveShapes() {
  const group = useRef<THREE.Group>(null!);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, (state.pointer.y * Math.PI) / 8, 0.05);
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (state.pointer.x * Math.PI) / 8, 0.05);
    }
  });

  return (
    <group ref={group}>
      {/* Cute minimal floating flowers */}
      <Float speed={2} rotationIntensity={0.6} floatIntensity={1.5}>
        <MinimalFlower position={[-1.8, 1.2, -2]} rotation={[0.2, 0.4, 0]} size={1.2} color="#ffffff" centerColor="#ffcd70" />
      </Float>
      
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={2}>
        <MinimalFlower position={[2.2, -0.2, -1.5]} rotation={[-0.2, -0.3, 0.5]} size={0.9} color="#fce4e4" centerColor="#ffb347" />
      </Float>
      
      <Float speed={2.5} rotationIntensity={0.4} floatIntensity={1}>
        <MinimalFlower position={[0.5, -2, -3]} rotation={[0.5, -0.1, -0.3]} size={1.4} color="#e5f0ea" centerColor="#ffcc66" />
      </Float>
      
      {/* Wholesome floating text */}
      <Float speed={1.5} floatIntensity={1} rotationIntensity={0.2}>
        <Text
          position={[0, 2.2, -1]}
          fontSize={0.25}
          color="#8a6f5a"
          letterSpacing={0.15}
          fontStyle="italic"
        >
          all bodies are beautiful
        </Text>
      </Float>
    </group>
  );
}

export default function LandingScreen({ onEnter }: { onEnter: () => void }) {
  const [idx, setIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % TICKERS.length), 3800);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="relative full-h safe-bottom flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "radial-gradient(ellipse 80% 60% at 20% 20%, #fce8da 0%, #faf8f4 55%), radial-gradient(ellipse 70% 60% at 80% 80%, #dff0e0 0%, transparent 60%)" }}
    >
      {/* 3D Canvas Background */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <ambientLight intensity={1.5} />
          <directionalLight position={[10, 10, 5]} intensity={2} />
          <Environment preset="city" />
          <Suspense fallback={null}>
            <InteractiveShapes />
          </Suspense>
        </Canvas>
      </div>

      {/* ── Wordmark ───────────────────────────────────────── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.3 }}
        className="absolute top-9 step-label"
        style={{ zIndex: 10, letterSpacing: "0.3em" }}
      >
        privatebooth · @stillfiguringoutsidd
      </motion.p>

      {/* ── Main content ───────────────────────────────────── */}
      <div
        className="flex flex-col items-center gap-6 max-w-[460px] text-center pointer-events-none"
        style={{ zIndex: 10, position: "relative" }}
      >
        {/* Tag pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5"
          style={{
            background: "rgba(255,255,255,0.4)",
            border: "1px solid rgba(138,111,90,0.15)",
            borderRadius: 99,
            backdropFilter: "blur(16px)",
            fontSize: 10,
            letterSpacing: "0.22em",
            color: "var(--accent)",
            textTransform: "uppercase",
          }}
        >
          <span style={{ fontSize: 7 }}>●</span>
          <span>a personal photobooth</span>
          <span style={{ fontSize: 7 }}>●</span>
        </motion.div>

        {/* Headline — staggered letters on word level */}
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="screen-heading"
            style={{
              fontSize: "clamp(3.2rem, 10vw, 6.5rem)",
              lineHeight: 1.05,
            }}
          >
            see yourself
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="screen-heading"
            style={{
              fontSize: "clamp(3.2rem, 10vw, 6.5rem)",
              lineHeight: 1.05,
              background: "linear-gradient(110deg, #c0604a 0%, #9060b8 40%, #3a8a64 80%, #c09040 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            differently
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="subtext"
          style={{ fontSize: 15, maxWidth: 320 }}
        >
          still figuring this out, one photo at a time
        </motion.p>

        {/* CTA */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={onEnter}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          id="enter-booth-btn"
          whileTap={{ scale: 0.97 }}
          className="cursor-pointer border-none outline-none mt-3 pointer-events-auto"
          style={{
            padding: "15px 44px",
            borderRadius: 99,
            background: hovered
              ? "linear-gradient(110deg, #c0604a, #9060b8, #3a8a64)"
              : "var(--text-1)",
            color: "var(--bg)",
            fontSize: 11,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 600,
            transition: "background 0.5s ease, box-shadow 0.3s",
            boxShadow: hovered
              ? "0 6px 32px rgba(138,111,90,0.28)"
              : "0 2px 12px rgba(0,0,0,0.14)",
          }}
        >
          enter the booth
        </motion.button>
      </div>

      {/* ── Ticker ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.2 }}
        className="absolute bottom-10 flex flex-col items-center gap-3"
        style={{ zIndex: 10 }}
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.5 }}
            className="serif"
            style={{
              fontSize: 12,
              color: "var(--text-2)",
              fontStyle: "italic",
              letterSpacing: "0.06em",
              textAlign: "center",
            }}
          >
            {TICKERS[idx]}
          </motion.p>
        </AnimatePresence>
        <div style={{ width: 24, height: 1, background: "var(--border)" }} />
        <p style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.35em", textTransform: "uppercase" }}>
          no uploads stored
        </p>
      </motion.div>
    </div>
  );
}
