"use client";
import { motion } from "framer-motion";

export default function InstagramGrid() {
  const shades = ["#e8e4de", "#dedad3", "#e4e0d9", "#dbd7d0", "#e0dcd5", "#d8d4cc"];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ background: "var(--surface)" }}
    >
      <motion.div
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
        transition={{ duration: 0.8 }}
        className="origin-center mb-16"
        style={{ width: 40, height: 1, background: "var(--border-2)" }}
      />

      <motion.h2
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-2"
        style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}
      >
        more of this on instagram
      </motion.h2>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-12" style={{ fontSize: 13 }}
      >
        @stillfiguringoutsidd
      </motion.p>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1" style={{ width: 260 }}>
        {shades.map((shade, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.06 }}
            style={{ aspectRatio: "1/1", background: shade, borderRadius: 2 }}
          />
        ))}
      </div>

      <motion.a
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        href="https://www.instagram.com/stillfiguringoutsidd"
        target="_blank" rel="noopener noreferrer"
        id="instagram-grid-link"
        className="accent-btn mt-12"
        style={{ display: "inline-block", textDecoration: "none", borderRadius: 2 }}
      >
        open instagram
      </motion.a>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
        className="mt-14 serif"
        style={{ fontSize: 13, color: "var(--text-3)", fontStyle: "italic" }}
      >
        still figuring this out — since always
      </motion.p>
    </div>
  );
}
