"use client";
import { motion } from "framer-motion";

export default function ResultScreen({
  imageSrc,
  onReset,
}: {
  imageSrc: string;
  onReset: () => void;
}) {
  const handleDownload = async () => {
    try {
      const res = await fetch(imageSrc);
      const blob = await res.blob();
      const filename = `booth-${Date.now()}.png`;
      if (navigator.share) {
        try {
          const file = new File([blob], filename, { type: "image/png" });
          await navigator.share({ files: [file], title: "My Photostrip" });
          return; // Shared natively
        } catch (e) {
          // Fallback if sharing is aborted or unsupported
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
    }
  };

  return (
    <div
      className="full-h safe-bottom flex flex-col items-center justify-center px-5 py-10"
      style={{ background: "var(--bg)" }}
    >
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-10">
        03 — your moment
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-3"
        style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)" }}
      >
        this version{" "}
        <span className="gradient-text">feels different</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-8" style={{ fontSize: 13 }}
      >
        keep it · share it · come back to it
      </motion.p>

      {/* Polaroid frame */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: "#fefcf8",
          padding: "12px 12px 48px 12px",
          borderRadius: 3,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08), 0 12px 40px rgba(0,0,0,0.13)",
          width: "100%",
          maxWidth: "min(300px, 85vw)",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="Your photo strip"
          style={{ width: "100%", display: "block", borderRadius: 2 }}
        />
        {/* Polaroid bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 flex items-center justify-center"
          style={{ height: 48 }}
        >
          {/* Gradient dot-line */}
          <div style={{ width: 20, height: 1.5, background: "var(--gradient)", opacity: 0.5, borderRadius: 1 }} />
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col sm:flex-row items-center gap-4 mt-10"
      >
        <a
          href="https://www.instagram.com/stillfiguringoutsidd"
          target="_blank"
          rel="noopener noreferrer"
          id="instagram-link"
          className="accent-btn"
          style={{ display: "inline-block", textDecoration: "none" }}
        >
          follow on instagram
        </a>
        <button onClick={handleDownload} id="download-btn" className="ghost-btn">
          save photo
        </button>
        <button onClick={onReset} id="try-again-btn" className="ghost-btn" style={{ color: "var(--text-3)" }}>
          try again
        </button>
      </motion.div>
    </div>
  );
}
