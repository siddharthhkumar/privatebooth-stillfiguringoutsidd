"use client";
import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";

export default function UploadSection({ onUpload }: { onUpload: (url: string) => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setPreview(url);
      onUpload(url);
    };
    reader.readAsDataURL(file);
  }, [onUpload]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "var(--bg)" }}
    >
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-12">
        01 — upload
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-3"
        style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
      >
        maybe this one matters
      </motion.h2>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-12"
      >
        drop a photo · see what it becomes
      </motion.p>

      {/* Drop zone */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        onClick={() => !preview && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) processFile(f); }}
        id="upload-dropzone"
        style={{
          width: "100%", maxWidth: 420, aspectRatio: "4/3",
          borderRadius: 4,
          border: dragging ? "1px solid var(--accent)" : "1px solid var(--border)",
          background: dragging ? "var(--surface-2)" : "var(--surface)",
          cursor: preview ? "default" : "pointer",
          position: "relative", overflow: "hidden",
          transition: "all 0.35s",
          boxShadow: dragging ? "0 0 24px var(--glow)" : "0 1px 4px rgba(0,0,0,0.05)",
        }}
      >
        {preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div
              onClick={() => inputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
              style={{
                background: "rgba(250,248,244,0)",
                transition: "background 0.3s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(250,248,244,0.75)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(250,248,244,0)")}
            >
              <span style={{ fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--text-2)", opacity: 0 }}
                className="group-hover:opacity-100"
              >
                change photo
              </span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <p style={{ fontSize: 13, color: "var(--text-2)" }}>drag & drop or click</p>
            <p style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.25em" }}>jpg · png · webp</p>
          </div>
        )}
      </motion.div>

      <input ref={inputRef} type="file" accept="image/*"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ""; }}
        className="hidden" id="file-input" />

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        className="mt-8" style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.3em" }}
      >
        stays on your device
      </motion.p>
    </div>
  );
}
