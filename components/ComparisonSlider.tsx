"use client";
import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";

interface ComparisonSliderProps {
  beforeSrc: string;
  afterSrc: string;
  onNext: () => void;
}

export default function ComparisonSlider({ beforeSrc, afterSrc, onNext }: ComparisonSliderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "var(--bg)" }}
    >
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-12">
        03 — compare
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-3"
        style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
      >
        this one felt right
      </motion.h2>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-10"
      >
        drag to see the difference
      </motion.p>

      {/* Comparison */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        ref={ref}
        id="comparison-slider"
        onClick={(e) => update(e.clientX)}
        onPointerMove={(e) => dragging.current && update(e.clientX)}
        onPointerUp={() => { dragging.current = false; }}
        style={{
          width: "100%", maxWidth: 440, aspectRatio: "4/3",
          borderRadius: 4, position: "relative", overflow: "hidden",
          cursor: "col-resize", userSelect: "none",
          border: "1px solid var(--border)",
          boxShadow: "0 2px 24px rgba(0,0,0,0.08)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={afterSrc} alt="After"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          draggable={false}
        />
        <div style={{ position: "absolute", inset: 0, width: `${pos}%`, overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={beforeSrc} alt="Before"
            style={{
              position: "absolute", inset: 0, height: "100%", objectFit: "cover",
              width: `${100 / (pos / 100)}%`,
            }}
            draggable={false}
          />
        </div>

        {/* Divider */}
        <div style={{
          position: "absolute", top: 0, bottom: 0, left: `${pos}%`,
          width: 1.5, background: "rgba(255,255,255,0.7)", transform: "translateX(-50%)"
        }} />

        {/* Handle */}
        <div
          onPointerDown={(e) => { dragging.current = true; (e.target as Element).setPointerCapture(e.pointerId); }}
          style={{
            position: "absolute", top: "50%", left: `${pos}%`,
            transform: "translate(-50%, -50%)", zIndex: 10,
            width: 36, height: 36, borderRadius: "50%",
            background: "var(--bg)", border: "1px solid var(--border-2)",
            boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "grab",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M5 2L1 7l4 5M9 2l4 5-4 5" stroke="var(--text-2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <span style={{ position: "absolute", top: 12, left: 12, fontSize: 9, color: "rgba(255,255,255,0.6)", letterSpacing: "0.3em", textTransform: "uppercase" }}>before</span>
        <span style={{ position: "absolute", top: 12, right: 12, fontSize: 9, color: "rgba(255,255,255,0.6)", letterSpacing: "0.3em", textTransform: "uppercase" }}>after</span>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
        className="mt-12"
      >
        <button onClick={onNext} id="save-continue-btn" className="accent-btn">
          save & continue
        </button>
      </motion.div>
    </div>
  );
}
