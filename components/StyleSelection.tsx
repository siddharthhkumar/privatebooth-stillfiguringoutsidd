"use client";
import { motion } from "framer-motion";
import type { FilterStyle } from "@/lib/filters";

const STYLES: { id: FilterStyle; label: string; tone: string; desc: string; swatch: string }[] = [
  {
    id: "classic",
    label: "Classic",
    tone: "black & white",
    desc: "timeless · honest · high contrast",
    swatch: "linear-gradient(160deg, #f0f0f0 0%, #666 55%, #111 100%)",
  },
  {
    id: "cinematic",
    label: "Cinematic",
    tone: "warm film",
    desc: "golden tones · soft shadows · story",
    swatch: "linear-gradient(160deg, #f0d8b0 0%, #9a6830 55%, #2a1400 100%)",
  },
  {
    id: "minimal",
    label: "Minimal",
    tone: "soft haze",
    desc: "lifted · airy · barely-there filter",
    swatch: "linear-gradient(160deg, #f8f5f0 0%, #d8d0c8 55%, #b0a898 100%)",
  },
];

interface StyleSelectionProps {
  selected: FilterStyle | null;
  onSelect: (s: FilterStyle) => void;
  onNext: () => void;
  headingOverride?: string;
  subOverride?: string;
}

export default function StyleSelection({
  selected, onSelect, onNext, headingOverride, subOverride,
}: StyleSelectionProps) {
  return (
    <div
      className="full-h safe-bottom flex flex-col items-center justify-center px-5 py-10"
      style={{ background: "var(--bg)" }}
    >
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-10">
        02 — style
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-3"
        style={{ fontSize: "clamp(1.8rem, 5vw, 3.2rem)" }}
      >
        {headingOverride ? (
          <>
            <span className="gradient-text">{headingOverride}</span>
          </>
        ) : (
          <>not perfect, <span className="gradient-text">but closer</span></>
        )}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-10" style={{ fontSize: 13 }}
      >
        {subOverride ?? "choose how you want to be seen"}
      </motion.p>

      {/* Style cards — stack on mobile */}
      <div className="flex flex-col sm:flex-row gap-3 w-full" style={{ maxWidth: 580 }}>
        {STYLES.map((s, i) => (
          <motion.button
            key={s.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect(s.id)}
            id={`style-${s.id}`}
            whileHover={{ y: -3 }}
            className="flex-1 flex flex-col gap-3 cursor-pointer text-left border-none outline-none transition-all duration-300"
            style={{
              background: selected === s.id ? "var(--surface-2)" : "var(--surface)",
              border: selected === s.id ? "1.5px solid transparent" : "1px solid var(--border)",
              backgroundImage: selected === s.id
                ? `linear-gradient(var(--surface-2), var(--surface-2)), var(--gradient)`
                : "none",
              backgroundOrigin: selected === s.id ? "padding-box, border-box" : undefined,
              borderRadius: 6,
              padding: "clamp(14px, 3vw, 22px)",
              boxShadow: selected === s.id ? "0 2px 20px rgba(144,96,184,0.14)" : "0 1px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ width: "100%", height: 48, borderRadius: 4, background: s.swatch }} />

            {selected === s.id && (
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                style={{
                  position: "absolute", top: 10, right: 10,
                  width: 20, height: 20, borderRadius: "50%",
                  background: "var(--gradient)", display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <span style={{ fontSize: 9, color: "white" }}>✓</span>
              </motion.div>
            )}

            <div className="flex flex-col gap-1" style={{ position: "relative" }}>
              <p className="serif" style={{ fontSize: 19, fontStyle: "italic", color: selected === s.id ? "var(--text-1)" : "var(--text-2)" }}>
                {s.label}
              </p>
              <p className={selected === s.id ? "gradient-text" : ""} style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: selected === s.id ? undefined : "var(--text-3)" }}>
                {s.tone}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4, lineHeight: 1.6 }}>
                {s.desc}
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      <motion.div animate={{ opacity: selected ? 1 : 0.35 }} className="mt-10">
        <button
          onClick={() => selected && onNext()}
          disabled={!selected}
          id="preview-btn"
          className="accent-btn"
          style={{ cursor: selected ? "pointer" : "default" }}
        >
          {selected ? "preview →" : "choose a style"}
        </button>
      </motion.div>
    </div>
  );
}
