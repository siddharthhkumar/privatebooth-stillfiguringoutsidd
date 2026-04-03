"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";

const TICKERS = [
  "your body is not a before photo",
  "beauty was never one thing",
  "you are allowed to take up space",
  "no version of you needs fixing",
  "this moment is already enough",
];

/* Floating soft blobs */
const BLOBS = [
  { w: 560, h: 460, x: "-18%", y: "-22%", color: "rgba(255,185,155,0.82)", delay: 0 },
  { w: 440, h: 540, x: "58%",  y: "-12%", color: "rgba(170,210,178,0.75)", delay: 2 },
  { w: 500, h: 400, x: "2%",   y: "52%",  color: "rgba(195,178,230,0.72)", delay: 1 },
  { w: 400, h: 460, x: "62%",  y: "48%",  color: "rgba(255,195,175,0.72)", delay: 3 },
  { w: 300, h: 320, x: "38%",  y: "22%",  color: "rgba(250,220,180,0.60)", delay: 1.5 },
];

/* Floating sparkle dots */
const SPARKS = [
  { x: "18%",  y: "22%", size: 5,  delay: 0   },
  { x: "82%",  y: "18%", size: 4,  delay: 0.7 },
  { x: "12%",  y: "70%", size: 6,  delay: 1.4 },
  { x: "78%",  y: "72%", size: 4,  delay: 0.3 },
  { x: "50%",  y: "10%", size: 5,  delay: 1.1 },
  { x: "50%",  y: "88%", size: 3,  delay: 0.5 },
];

export default function LandingScreen({ onEnter }: { onEnter: () => void }) {
  const [idx, setIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % TICKERS.length), 3800);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="relative full-h safe-bottom flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "radial-gradient(ellipse 80% 60% at 20% 20%, #fce8da 0%, #faf8f4 55%), radial-gradient(ellipse 70% 60% at 80% 80%, #dff0e0 0%, transparent 60%)" }}
    >
      {/* ── Animated gradient blobs ────────────────────────── */}
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: b.w, height: b.h,
            left: b.x, top: b.y,
            background: b.color,
            filter: "blur(80px)",
          }}
          animate={{
            x: [0, 24, -16, 0],
            y: [0, -20, 18, 0],
            scale: [1, 1.06, 0.97, 1],
          }}
          transition={{
            duration: 12 + i * 2,
            delay: b.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* ── Floating sparkle dots ──────────────────────────── */}
      {SPARKS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: s.size, height: s.size,
            left: s.x, top: s.y,
            background: "rgba(138,111,90,0.3)",
          }}
          animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 3.5, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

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
        className="flex flex-col items-center gap-6 max-w-[460px] text-center"
        style={{ zIndex: 10, position: "relative" }}
      >
        {/* Tag pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5"
          style={{
            background: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(138,111,90,0.2)",
            borderRadius: 99,
            backdropFilter: "blur(12px)",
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
          ref={btnRef}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={onEnter}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          id="enter-booth-btn"
          whileTap={{ scale: 0.97 }}
          className="cursor-pointer border-none outline-none mt-3"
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
