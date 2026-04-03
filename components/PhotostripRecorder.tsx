"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PhotostripProps {
  onFramesCaptured: (frames: string[]) => void;
  onBack: () => void;
}

const COUNTDOWN_SECS = 3;
const FLASH_MS = 320;

const AFFIRMATIONS = [
  "you look exactly right",
  "this moment is real",
  "your body is enough",
  "beauty lives in the ordinary",
  "you don't need to fix anything",
  "real is rare — stay there",
];

export default function PhotostripRecorder({ onFramesCaptured, onBack }: PhotostripProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const framesRef = useRef<string[]>([]);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stripCount, setStripCount] = useState(4);
  const [phase, setPhase] = useState<"pick" | "idle" | "countdown" | "flash" | "done">("pick");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shotsTaken, setShotsTaken] = useState(0);
  const [previews, setPreviews] = useState<string[]>([]);
  const [affirmation, setAffirmation] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current && mounted) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => { if (mounted) setCameraReady(true); };
        }
      })
      .catch(() => { if (mounted) setCameraError("camera access denied — allow it in your browser settings"); });
    return () => { mounted = false; streamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const captureFrame = useCallback(() => {
    const v = videoRef.current;
    if (!v) return "";
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth || 640;
    canvas.height = v.videoHeight || 480;
    const ctx = canvas.getContext("2d")!;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0);
    return canvas.toDataURL("image/png");
  }, []);

  const shootNext = useCallback(() => {
    if (framesRef.current.length >= stripCount) return;
    setPhase("countdown");
    let count = COUNTDOWN_SECS;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      if (count === 0) {
        clearInterval(interval);
        setCountdown(null);
        setPhase("flash");
        const url = captureFrame();
        framesRef.current = [...framesRef.current, url];
        const n = framesRef.current.length;
        setShotsTaken(n);
        setPreviews([...framesRef.current]);
        const msg = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
        setAffirmation(msg);
        setTimeout(() => setAffirmation(null), 2600);
        setTimeout(() => {
          if (n < stripCount) setPhase("idle");
          else { streamRef.current?.getTracks().forEach((t) => t.stop()); setPhase("done"); }
        }, FLASH_MS);
      } else setCountdown(count);
    }, 1000);
  }, [captureFrame, stripCount]);

  const handleUse = () => { if (framesRef.current.length > 0) onFramesCaptured(framesRef.current); };
  const handleRetake = () => { framesRef.current = []; setShotsTaken(0); setPreviews([]); setAffirmation(null); setPhase("pick"); };

  // ── Count picker ─────────────────────────────────────────────
  if (phase === "pick") {
    return (
      <div className="full-h safe-bottom flex flex-col items-center justify-center px-5 relative overflow-hidden"
        style={{ background: "var(--bg)" }}
      >
        {/* Faint camera preview bg */}
        <div className="absolute inset-0 overflow-hidden opacity-[0.06] pointer-events-none">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
        </div>

        <button onClick={onBack} className="ghost-btn absolute top-8 left-8" style={{ fontSize: 9 }}>back</button>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-12 relative">
          01 — live booth
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="screen-heading mb-3 relative"
          style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)" }}
        >
          how long is this moment?
        </motion.h2>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="subtext mb-14 relative"
        >
          choose how many shots
        </motion.p>

        {/* Count selector */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="flex relative"
          style={{ border: "1px solid var(--border)", borderRadius: 3 }}
        >
          {[3, 4, 5].map((n, i) => (
            <button
              key={n}
              onClick={() => setStripCount(n)}
              id={`count-${n}`}
              className="flex flex-col items-center justify-center gap-1 cursor-pointer border-none outline-none transition-all duration-300"
              style={{
                width: 88, paddingTop: 28, paddingBottom: 28,
                background: stripCount === n ? "var(--surface-2)" : "var(--bg)",
                borderRight: i < 2 ? "1px solid var(--border)" : "none",
                position: "relative",
              }}
            >
              <p className="serif" style={{ fontSize: 28, fontStyle: "italic", color: stripCount === n ? "var(--text-1)" : "var(--text-3)" }}>
                {n}
              </p>
              <p style={{ fontSize: 9, color: stripCount === n ? "var(--text-2)" : "var(--text-3)", letterSpacing: "0.2em" }}>
                shots
              </p>
              {stripCount === n && (
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1, background: "var(--accent)" }} />
              )}
            </button>
          ))}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          onClick={() => setPhase("idle")}
          disabled={!cameraReady && !cameraError}
          id="start-strip-btn"
          className="accent-btn mt-14 relative"
          style={{ opacity: (!cameraReady && !cameraError) ? 0.3 : 1 }}
        >
          start the strip
        </motion.button>

        {cameraError && (
          <p className="mt-6 relative" style={{ fontSize: 11, color: "var(--text-3)", letterSpacing: "0.12em", textAlign: "center" }}>
            {cameraError}
          </p>
        )}

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="mt-10 relative" style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.3em" }}
        >
          camera stays on your device
        </motion.p>
      </div>
    );
  }

  // ── Shooting screen ───────────────────────────────────────────
  return (
    <div className="full-h safe-bottom flex flex-col items-center justify-center px-4 py-10"
      style={{ background: "var(--bg)" }}
    >
      <button onClick={onBack} className="ghost-btn absolute top-8 left-8" style={{ fontSize: 9 }}>back</button>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-label mb-8">
        01 — live booth · {stripCount} shots
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        className="screen-heading mb-2"
        style={{ fontSize: "clamp(1.5rem, 4vw, 2.6rem)" }}
      >
        {phase === "done" ? (
          <><span className="gradient-text">all moments</span>{" "} captured</>
        ) : (
          <><span className="gradient-text">{shotsTaken}</span>{" of "}{stripCount}</>
        )}
      </motion.h2>

      <p className="subtext mb-8" style={{ fontSize: 13 }}>
        {phase === "idle" && (shotsTaken === 0 ? "take your time" : `${stripCount - shotsTaken} more to go`)}
        {phase === "countdown" && "smile if you want to"}
        {phase === "flash" && "captured"}
        {phase === "done" && "choose a style for your strip"}
      </p>

      <div className="flex gap-5 items-start justify-center w-full max-w-2xl">
        {/* Camera viewfinder */}
        <div className="relative flex-shrink-0 overflow-hidden"
          style={{
            width: "min(220px, 58vw)",
            aspectRatio: "2/3",
            border: "1px solid var(--border)",
            borderRadius: 3,
            background: "var(--surface-2)",
          }}
        >
          {phase !== "done" ? (
            <video ref={videoRef} autoPlay playsInline muted
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }}
              id="strip-camera-video"
            />
          ) : previews[previews.length - 1] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previews[previews.length - 1]} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )}

          {/* Flash */}
          <AnimatePresence>
            {phase === "flash" && (
              <motion.div
                initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: FLASH_MS / 1000 }}
                className="absolute inset-0 pointer-events-none"
                style={{ background: "var(--bg)" }}
              />
            )}
          </AnimatePresence>

          {/* Countdown */}
          <AnimatePresence>
            {countdown !== null && (
              <motion.div
                key={countdown}
                initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center"
                style={{ background: "rgba(250,248,244,0.6)" }}
              >
                <span className="serif" style={{ fontSize: "4rem", color: "var(--text-1)", fontStyle: "italic" }}>
                  {countdown}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Viewfinder corners */}
          {(phase === "idle" || phase === "countdown") && cameraReady && (
            <>
              <div style={{ position: "absolute", top: 8, left: 8, width: 16, height: 16, borderTop: "1px solid var(--border-2)", borderLeft: "1px solid var(--border-2)" }} />
              <div style={{ position: "absolute", top: 8, right: 8, width: 16, height: 16, borderTop: "1px solid var(--border-2)", borderRight: "1px solid var(--border-2)" }} />
              <div style={{ position: "absolute", bottom: 24, left: 8, width: 16, height: 16, borderBottom: "1px solid var(--border-2)", borderLeft: "1px solid var(--border-2)" }} />
              <div style={{ position: "absolute", bottom: 24, right: 8, width: 16, height: 16, borderBottom: "1px solid var(--border-2)", borderRight: "1px solid var(--border-2)" }} />
            </>
          )}

          {/* Error */}
          {cameraError && (
            <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
              <p style={{ fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>{cameraError}</p>
            </div>
          )}

          {/* Loading */}
          {!cameraReady && !cameraError && phase !== "done" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="spin" style={{ width: 18, height: 18, border: "1px solid var(--border-2)", borderTopColor: "var(--text-3)", borderRadius: "50%" }} />
            </div>
          )}

          {/* Progress dots */}
          {phase !== "done" && (
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
              {Array.from({ length: stripCount }).map((_, i) => (
                <div key={i} style={{
                  width: 5, height: 5, borderRadius: "50%",
                  background: i < shotsTaken ? "var(--accent)" : "var(--border)",
                  transition: "background 0.3s",
                }} />
              ))}
            </div>
          )}
        </div>

        {/* Preview thumbs */}
        <div className="hidden sm:flex flex-col gap-2">
          {Array.from({ length: stripCount }).map((_, i) => (
            <motion.div
              key={i}
              animate={{ opacity: previews[i] ? 1 : 0.3 }}
              style={{
                width: "min(66px, 16vw)", aspectRatio: "4/3",
                background: "var(--surface-2)",
                borderRadius: 2, overflow: "hidden",
                border: "1px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              {previews[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previews[i]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ fontSize: 9, color: "var(--text-3)" }}>{i + 1}</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Affirmation */}
      <AnimatePresence>
        {affirmation && (
          <motion.p
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="serif mt-5"
            style={{ fontSize: 14, fontStyle: "italic", color: "var(--text-2)", textAlign: "center" }}
          >
            {affirmation}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center gap-6 mt-10">
        {phase === "idle" && (
          <button
            onClick={shootNext}
            disabled={!cameraReady && !cameraError}
            id="strip-shutter-btn"
            className="accent-btn"
            style={{ opacity: (!cameraReady && !cameraError) ? 0.3 : 1 }}
          >
            {shotsTaken === 0 ? "take first shot" : "next shot"}
          </button>
        )}

        {phase === "done" && (
          <>
            <button onClick={handleUse} id="use-strip-btn" className="accent-btn">
              choose a style
            </button>
            <button onClick={handleRetake} id="strip-retry-btn" className="ghost-btn">
              retake
            </button>
          </>
        )}
      </div>

      <p className="mt-10" style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.3em" }}>
        camera stays on your device
      </p>
    </div>
  );
}
