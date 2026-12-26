"use client";

import React, { useState, useCallback } from "react";
import { SceneSection } from "@/components/experience/SceneSection";
import { SCENES } from "@/constants/motion";
import ScrollExperience from "@/components/experience/ScrollExperience";
import { ExperienceNav } from "@/components/experience/ExperienceNav";
import { SceneNav } from "@/components/experience/SceneNav";
import { AmbientCursorSpotlight } from "@/components/experience/AmbientCursorSpotlight";
import { BackgroundEnvironment } from "@/components/experience/background/BackgroundEnvironment";
import BusinessScene from "@/components/experience/scenes/BusinessScene";
import CustomerScene from "@/components/experience/scenes/CustomerScene";
import { StaffScene } from "@/components/experience/scenes/StaffScene";
import { ControlScene } from "@/components/experience/scenes/ControlScene";
import { SystemScene } from "@/components/experience/scenes/SystemScene";
import { PlatformScene } from "@/components/experience/scenes/PlatformScene";

export default function HomePage() {
  const [activeScene, setActiveScene] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleSceneChange = useCallback((sceneIndex: number, progress: number) => {
    setActiveScene((prev) => (prev === sceneIndex ? prev : sceneIndex));
    setScrollProgress(progress);
  }, []);

  const handleSelectScene = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(SCENES.length - 1, index));
    setActiveScene(clamped);

    // Smoothly scroll the native scroll container so URL/scrollbar/scrub stay 100% in sync
    if (typeof window !== "undefined") {
      const expEl = document.getElementById("experience-container");
      if (expEl) {
        const maxScroll = Math.max(0, expEl.offsetHeight - window.innerHeight);
        if (maxScroll > 0) {
          const targetTop = expEl.offsetTop + (clamped / (SCENES.length - 1)) * maxScroll;
          window.scrollTo({ top: targetTop, behavior: "smooth" });
          return;
        }
      }
      // Reduced-motion stacked fallback
      const section = document.querySelector(`[data-scene-index="${clamped}"]`);
      section?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="relative w-full min-h-screen overflow-x-clip bg-[#DED9D0] dark:bg-[#18120D] text-[#1E1E1E] dark:text-[#F5F2EB] transition-colors duration-500 selection:bg-[#37261A] selection:text-[#F5F2EB]">
      {/* Luxury Architectural Background Suite (Tactile Paper Grain, Watermark Numerals, Topography, Live Telemetry) */}
      <BackgroundEnvironment activeScene={activeScene} scrollProgress={scrollProgress} />

      {/* Interactive Cursor Ambient Spotlight (Luminous Refraction Follower) */}
      <AmbientCursorSpotlight />

      {/* Persistent Navigation */}
      <ExperienceNav />
      <SceneNav
        activeScene={activeScene}
        progress={scrollProgress}
        onSelectScene={handleSelectScene}
      />

      {/* Cinematic Stepped Operating System Stage Across All 6 Scenes */}
      <ScrollExperience
        activeScene={activeScene}
        onSceneChange={handleSceneChange}
      >
        {/* PAGE 01 — THE BUSINESS */}
        <SceneSection id={SCENES[0].id} index={0}>
          <BusinessScene onExplore={() => handleSelectScene(1)} />
        </SceneSection>

        {/* PAGE 02 — CUSTOMER EXPERIENCE */}
        <SceneSection id={SCENES[1].id} index={1}>
          <CustomerScene />
        </SceneSection>

        {/* PAGE 03 — STAFF OPERATIONS */}
        <SceneSection id={SCENES[2].id} index={2}>
          <StaffScene />
        </SceneSection>

        {/* PAGE 04 — BUSINESS CONTROL */}
        <SceneSection id={SCENES[3].id} index={3}>
          <ControlScene />
        </SceneSection>

        {/* PAGE 05 — THE OPERATING SYSTEM */}
        <SceneSection id={SCENES[4].id} index={4}>
          <SystemScene />
        </SceneSection>

        {/* PAGE 06 — FINAL PLATFORM / CTA */}
        <SceneSection id={SCENES[5].id} index={5}>
          <PlatformScene />
        </SceneSection>
      </ScrollExperience>
    </div>
  );
}
