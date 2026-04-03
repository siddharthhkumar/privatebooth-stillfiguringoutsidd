"use client";
import { motion } from "framer-motion";

export type BoothMode = "live" | "upload";

const MODES: {
  id: BoothMode;
  num: string;
  heading: string;
  sub: string;
  detail: string;
}[] = [
  {
    id: "live",
    num: "01",
    heading: "Live Booth",
    sub: "use your camera",
    detail: "3–5 shots · countdown · automatic strip",
  },
  {
    id: "upload",
    num: "02",
    heading: "Upload Booth",
    sub: "from your camera roll",
    detail: "3–5 photos · drag to arrange · styled strip",
  },
];

export default function ModeSelect({ onSelect }: { onSelect: (m: BoothMode) => void }) {
  return (
    <div
      className="full-h safe-bottom flex flex-col items-center justify-center px-5"
      style={{ background: "var(--bg)" }}
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="step-label mb-11"
      >
        choose your experience
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-14"
        style={{ fontSize: "clamp(2rem, 6vw, 3.5rem)" }}
      >
        how do you want to{" "}
        <span className="gradient-text">start?</span>
      </motion.h2>

      {/* Cards — stack on mobile, side-by-side on sm+ */}
      <div
        className="flex flex-col sm:flex-row w-full"
        style={{ maxWidth: 540, border: "1px solid var(--border)", borderRadius: 4 }}
      >
        {MODES.map((mode, i) => (
          <motion.button
            key={mode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect(mode.id)}
            id={`mode-${mode.id}`}
            className="flex-1 flex flex-col items-start gap-3 cursor-pointer border-none outline-none transition-colors duration-300 text-left group"
            style={{
              background: "var(--bg)",
              borderRight: i === 0 ? "1px solid var(--border)" : "none",
              borderBottom: i === 0 ? "1px solid var(--border)" : "none",
              padding: "clamp(24px, 5vw, 40px)",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--bg)"; }}
          >
            {/* Gradient step number */}
            <span className="gradient-text serif" style={{ fontSize: 13, fontStyle: "italic" }}>
              {mode.num}
            </span>

            <p className="serif" style={{ fontSize: 26, fontStyle: "italic", color: "var(--text-1)", fontWeight: 400 }}>
              {mode.heading}
            </p>

            <p style={{ fontSize: 12, color: "var(--text-2)", letterSpacing: "0.06em" }}>
              {mode.sub}
            </p>

            <p style={{ fontSize: 11, color: "var(--text-3)", lineHeight: 1.7, letterSpacing: "0.03em" }}>
              {mode.detail}
            </p>

            {/* Gradient bottom accent on hover */}
            <div
              className="mt-2 h-[1.5px] w-0 group-hover:w-full transition-all duration-500 origin-left"
              style={{ background: "var(--gradient)" }}
            />
          </motion.button>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-10 step-label"
        style={{ letterSpacing: "0.22em" }}
      >
        no retouching · no smoothing · just you
      </motion.p>
    </div>
  );
}
