"use client";
import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import StepTransition from "@/components/StepTransition";
import ModeSelect, { type BoothMode } from "@/components/ModeSelect";
import StyleSelection from "@/components/StyleSelection";
import ResultScreen from "@/components/ResultScreen";
import InstagramGrid from "@/components/InstagramGrid";
import type { FilterStyle } from "@/lib/filters";

const PhotostripRecorder = dynamic(() => import("@/components/PhotostripRecorder"), { ssr: false });
const UploadStripBuilder = dynamic(() => import("@/components/UploadStripBuilder"), { ssr: false });
const LandingScreen = dynamic(() => import("@/components/LandingScreen"), { ssr: false });

/**
 * Simplified 2-mode flow:
 *   landing → mode →
 *     live  → stripStyle → result
 *     upload → stripStyle → result
 */
type Step = "landing" | "mode" | "live" | "upload" | "stripStyle" | "result";

export default function Home() {
  const [step, setStep] = useState<Step>("landing");
  const [stripFrames, setStripFrames] = useState<string[]>([]);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<FilterStyle | null>(null);

  const reset = useCallback(() => {
    setStep("landing");
    setStripFrames([]);
    setProcessedImage(null);
    setSelectedStyle(null);
  }, []);

  const handleModeSelect = useCallback((mode: BoothMode) => {
    setSelectedStyle(null);
    setStripFrames([]);
    setProcessedImage(null);
    setStep(mode === "live" ? "live" : "upload");
  }, []);

  const handleFramesCaptured = useCallback((frames: string[]) => {
    setStripFrames(frames);
    setSelectedStyle(null);
    setStep("stripStyle");
  }, []);

  const handleStripStyleNext = useCallback(async () => {
    if (!selectedStyle || stripFrames.length === 0) return;
    const { buildStripWithFilter } = await import("@/lib/filters");
    const url = await buildStripWithFilter(stripFrames, selectedStyle);
    setProcessedImage(url);
    setStep("result");
  }, [selectedStyle, stripFrames]);

  return (
    <main>
      {step === "landing" && (
        <StepTransition stepKey="landing">
          <LandingScreen onEnter={() => setStep("mode")} />
        </StepTransition>
      )}

      {step === "mode" && (
        <StepTransition stepKey="mode">
          <ModeSelect onSelect={handleModeSelect} />
        </StepTransition>
      )}

      {step === "live" && (
        <StepTransition stepKey="live">
          <PhotostripRecorder
            onFramesCaptured={handleFramesCaptured}
            onBack={() => setStep("mode")}
          />
        </StepTransition>
      )}

      {step === "upload" && (
        <StepTransition stepKey="upload">
          <UploadStripBuilder
            onComplete={handleFramesCaptured}
            onBack={() => setStep("mode")}
          />
        </StepTransition>
      )}

      {step === "stripStyle" && (
        <StepTransition stepKey="stripStyle">
          <StyleSelection
            selected={selectedStyle}
            onSelect={setSelectedStyle}
            onNext={handleStripStyleNext}
            headingOverride="style your strip"
            subOverride={`choosing a look for all ${stripFrames.length} frames`}
          />
        </StepTransition>
      )}

      {step === "result" && processedImage && (
        <StepTransition stepKey="result">
          <ResultScreen imageSrc={processedImage} onReset={reset} />
          <InstagramGrid />
        </StepTransition>
      )}
    </main>
  );
}
