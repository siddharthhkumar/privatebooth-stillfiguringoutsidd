"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onBack: () => void;
}

const COUNTDOWN_SECS = 3;
const FLASH_MS = 300;

// Beauty affirmations shown between shots
const AFFIRMATIONS = [
  "you look exactly right",
  "this moment is real",
  "no filter needed for truth",
  "your body is enough",
  "this version of you is valid",
  "beauty lives in the ordinary",
];

export default function CameraCapture({ onCapture, onBack }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);

  // Start camera on mount
  useEffect(() => {
    let mounted = true;
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current && mounted) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (mounted) setCameraReady(true);
          };
        }
      } catch {
        if (mounted) setCameraError("camera access denied — upload a photo instead");
      }
    }
    startCamera();
    return () => {
      mounted = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const shootPhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    // Mirror (selfie natural feel)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    const url = canvas.toDataURL("image/png");
    setCaptured(url);
    setFlash(true);
    setTimeout(() => setFlash(false), FLASH_MS);
    // Random affirmation
    const msg = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    setAffirmation(msg);
    setTimeout(() => setAffirmation(null), 2800);
  }, []);

  const startCountdown = useCallback(() => {
    let count = COUNTDOWN_SECS;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      if (count === 0) {
        clearInterval(interval);
        setCountdown(null);
        shootPhoto();
      } else {
        setCountdown(count);
      }
    }, 1000);
  }, [shootPhoto]);

  const handleUse = () => {
    if (captured) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      onCapture(captured);
    }
  };

  const handleRetake = () => {
    setCaptured(null);
    setAffirmation(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] px-4 py-16">
      {/* Back */}
      <button
        onClick={onBack}
        className="absolute top-8 left-8 text-[10px] tracking-[0.25em] text-[#555] uppercase border-none bg-transparent cursor-pointer outline-none hover:text-[#9e9890] transition-colors"
      >
        ← back
      </button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-[10px] tracking-[0.35em] text-[#9e9890] uppercase mb-8"
      >
        01 — camera
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-[clamp(1.4rem,3.5vw,2.4rem)] text-[#f5f2ed] text-center mb-2 font-normal"
      >
        {captured ? "this one?" : "look at yourself"}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-xs text-[#9e9890] mb-8 tracking-wide text-center"
      >
        {captured ? "keep it or try again" : "the booth sees what you see"}
      </motion.p>

      {/* Camera viewport */}
      <div className="relative w-full max-w-sm aspect-[3/4] bg-[#111] rounded-sm overflow-hidden">
        {/* Live video (hidden when captured) */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${captured ? "opacity-0" : "opacity-100"}`}
          style={{ transform: "scaleX(-1)" }}
          id="camera-video"
        />

        {/* Captured image */}
        {captured && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={captured}
            alt="Captured"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Error state */}
        {cameraError && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="text-xs text-[#9e9890] leading-relaxed">{cameraError}</p>
          </div>
        )}

        {/* Flash overlay */}
        <AnimatePresence>
          {flash && (
            <motion.div
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: FLASH_MS / 1000 }}
              className="absolute inset-0 bg-[#f5f2ed] pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Countdown overlay */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div
              key={countdown}
              initial={{ opacity: 0, scale: 1.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="font-serif text-[6rem] text-[#f5f2ed]/80 leading-none">
                {countdown}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Viewfinder corners — minimal photobooth feel */}
        {!captured && cameraReady && (
          <>
            <div className="absolute top-3 left-3 w-5 h-5 border-t border-l border-[#f5f2ed]/20" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t border-r border-[#f5f2ed]/20" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b border-l border-[#f5f2ed]/20" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b border-r border-[#f5f2ed]/20" />
          </>
        )}

        {/* Loading state */}
        {!cameraReady && !cameraError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 border border-[#9e9890]/40 border-t-[#9e9890] rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Affirmation toast */}
      <AnimatePresence>
        {affirmation && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="mt-5 text-xs text-[#d4c5b0] tracking-[0.12em] italic text-center"
          >
            {affirmation}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Controls */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-col sm:flex-row items-center gap-6 mt-8">
        {!captured ? (
          <button
            onClick={startCountdown}
            disabled={!cameraReady || countdown !== null}
            id="shutter-btn"
            className="relative group text-[11px] tracking-[0.3em] text-[#f5f2ed] uppercase border-none bg-transparent cursor-pointer outline-none disabled:opacity-40 disabled:cursor-default"
          >
            {countdown !== null ? "get ready..." : "take photo"}
            <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-[#d4c5b0] transition-all duration-500 group-hover:opacity-60" />
          </button>
        ) : (
          <>
            <button
              onClick={handleUse}
              id="use-photo-btn"
              className="group relative text-[11px] tracking-[0.3em] text-[#f5f2ed] uppercase border-none bg-transparent cursor-pointer outline-none"
            >
              use this
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#d4c5b0] transition-all duration-500 group-hover:w-full" />
            </button>
            <span className="text-[#555] text-sm hidden sm:block">·</span>
            <button
              onClick={handleRetake}
              id="retake-btn"
              className="group relative text-[11px] tracking-[0.3em] text-[#9e9890] uppercase border-none bg-transparent cursor-pointer outline-none"
            >
              retake
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#9e9890] transition-all duration-500 group-hover:w-full" />
            </button>
          </>
        )}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-10 text-[10px] text-[#333] tracking-widest text-center"
      >
        camera never leaves your device — nothing is stored
      </motion.p>
    </div>
  );
}
