"use client";
import { useRef, useState, useCallback, useId } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";

interface StripPhoto { id: string; src: string; }

export default function UploadStripBuilder({
  onComplete, onBack,
}: {
  onComplete: (frames: string[]) => void;
  onBack: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<StripPhoto[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const uid = useId();
  const MIN = 3, MAX = 5;

  const processFiles = useCallback((files: FileList | File[]) => {
    Array.from(files).filter((f) => f.type.startsWith("image/")).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        setPhotos((prev) => {
          if (prev.length >= MAX) return prev;
          return [...prev, { id: `${uid}-${Date.now()}-${Math.random()}`, src }];
        });
      };
      reader.readAsDataURL(file);
    });
  }, [uid]);

  const removePhoto = (id: string) => setPhotos((p) => p.filter((x) => x.id !== id));
  const shuffle = () => setPhotos((p) => {
    const a = [...p];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });

  const canProceed = photos.length >= MIN;

  return (
    <div
      className="full-h safe-bottom flex flex-col items-center justify-center px-4 py-14"
      style={{ background: "var(--bg)" }}
    >
      <button onClick={onBack} className="ghost-btn absolute top-7 left-5" style={{ fontSize: 9 }}>
        back
      </button>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-10">
        01 — build your strip
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="screen-heading mb-3"
        style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)" }}
      >
        upload {" "}
        <span className="gradient-text">&amp; arrange</span>
      </motion.h2>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="subtext mb-10" style={{ fontSize: 13 }}
      >
        {MIN}–{MAX} photos · drag to reorder · choose a style after
      </motion.p>

      {/* Empty / Drop zone */}
      {photos.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); processFiles(e.dataTransfer.files); }}
          id="strip-upload-dropzone"
          style={{
            width: "100%", maxWidth: 360, height: 170, borderRadius: 6,
            border: `1.5px dashed ${dragOver ? "transparent" : "var(--border-2)"}`,
            backgroundImage: dragOver ? "var(--gradient)" : "none",
            backgroundOrigin: dragOver ? "border-box" : undefined,
            padding: dragOver ? 1.5 : 0,
            background: dragOver ? "var(--gradient-soft)" : "var(--surface)",
            cursor: "pointer", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 10, transition: "all 0.3s",
          }}
        >
          <p style={{ fontSize: 13, color: "var(--text-2)" }}>tap to upload or drag</p>
          <p style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.2em" }}>up to {MAX} images</p>
        </motion.div>
      )}

      {/* Reorderable strip */}
      {photos.length > 0 && (
        <div
          className="w-full"
          style={{
            maxWidth: "min(640px, 100vw)",
            overflowX: "auto",
            WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
          }}
        >
          <Reorder.Group
            axis="x"
            values={photos}
            onReorder={setPhotos}
            style={{
              display: "flex",
              gap: 12,
              padding: "4px 16px 16px",
              justifyContent: photos.length <= 3 ? "center" : "flex-start",
              minWidth: "min-content",
            }}
          >
            {photos.map((photo, idx) => (
              <Reorder.Item
                key={photo.id}
                value={photo}
                style={{ flexShrink: 0, cursor: "grab" }}
                whileDrag={{ scale: 1.07, rotate: 2, zIndex: 50, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              >
                {/* Mini polaroid */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.82 }} animate={{ opacity: 1, scale: 1 }}
                  style={{
                    width: "clamp(100px, 22vw, 120px)",
                    background: "#fefcf8",
                    padding: "7px 7px 28px 7px",
                    borderRadius: 3,
                    boxShadow: "0 2px 14px rgba(0,0,0,0.18)",
                    position: "relative",
                  }}
                >
                  <div style={{ width: "100%", aspectRatio: "1/1", overflow: "hidden" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src} alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
                      draggable={false}
                    />
                  </div>
                  {/* Number */}
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span className="serif" style={{ fontSize: 11, fontStyle: "italic", color: "#9a8878" }}>
                      {idx + 1}
                    </span>
                  </div>
                  {/* Remove */}
                  <button
                    onClick={(e) => { e.stopPropagation(); removePhoto(photo.id); }}
                    style={{
                      position: "absolute", top: -7, right: -7, width: 20, height: 20,
                      borderRadius: "50%", background: "var(--bg)", border: "1px solid var(--border-2)",
                      cursor: "pointer", fontSize: 9, color: "var(--text-3)",
                      display: "flex", alignItems: "center", justifyContent: "center", outline: "none",
                    }}
                  >✕</button>
                </motion.div>
              </Reorder.Item>
            ))}

            {/* Add slot */}
            {photos.length < MAX && (
              <motion.button
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                onClick={() => inputRef.current?.click()}
                style={{
                  flexShrink: 0,
                  width: "clamp(100px, 22vw, 120px)",
                  height: "clamp(130px, 29vw, 152px)",
                  borderRadius: 3, border: "1.5px dashed var(--border-2)",
                  background: "var(--surface)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5,
                  outline: "none",
                }}
                id="add-photo-btn"
              >
                <span style={{ fontSize: 18, color: "var(--text-3)" }}>+</span>
                <span style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.2em" }}>{MAX - photos.length} left</span>
              </motion.button>
            )}
          </Reorder.Group>
        </div>
      )}

      {/* Progress + controls */}
      {photos.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex items-center gap-4 mt-5 mb-10"
        >
          {/* Gradient pills */}
          <div className="flex gap-1.5">
            {Array.from({ length: MAX }).map((_, i) => (
              <motion.div key={i}
                animate={{ width: i < photos.length ? 18 : 6 }}
                transition={{ duration: 0.3 }}
                style={{
                  height: 5, borderRadius: 3,
                  background: i < photos.length ? "var(--gradient)" : "var(--border)",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 10, color: "var(--text-3)" }}>{photos.length}/{MAX}</span>
          {photos.length >= 2 && (
            <button onClick={shuffle} className="ghost-btn" style={{ fontSize: 9 }}>shuffle</button>
          )}
        </motion.div>
      )}

      <input
        ref={inputRef} type="file" accept="image/*" multiple
        onChange={(e) => { if (e.target.files) processFiles(e.target.files); e.target.value = ""; }}
        className="hidden" id="strip-file-input"
      />

      <AnimatePresence>
        {canProceed && (
          <motion.button
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            onClick={() => onComplete(photos.map((p) => p.src))}
            id="build-strip-btn" className="accent-btn"
          >
            choose a style →
          </motion.button>
        )}
      </AnimatePresence>

      {!canProceed && photos.length > 0 && (
        <p style={{ fontSize: 11, color: "var(--text-3)", letterSpacing: "0.15em" }}>
          {MIN - photos.length} more photo{MIN - photos.length > 1 ? "s" : ""} to continue
        </p>
      )}

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
        className="mt-8" style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.3em" }}
      >
        nothing leaves your device
      </motion.p>
    </div>
  );
}
