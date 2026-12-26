"use client";

import React from "react";
import { SCENES } from "@/constants/motion";

interface GhostWatermarkNumeralsProps {
  activeScene: number;
  scrollProgress?: number;
}

/**
 * GhostWatermarkNumerals
 * Monumental architectural display numerals drifting in the deep background.
 * Creates monumental spatial depth behind the 3D diorama with continuous scroll parallax.
 */
export function GhostWatermarkNumerals({ activeScene, scrollProgress = 0 }: GhostWatermarkNumeralsProps) {
  const currentScene = SCENES[activeScene] ?? SCENES[0];
  const numeral = currentScene.number ?? `0${activeScene + 1}`;
  const localOffset = scrollProgress * 5 - activeScene; // -0.5 -> +0.5 within each scene
  const parallaxY = -localOffset * 90;
  const parallaxScale = 1 + Math.abs(localOffset) * 0.08;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden select-none flex items-center justify-center"
    >
      {/* Monumental Architectural Watermark Numeral */}
      <div
        key={numeral}
        className="font-serif font-black text-[36vw] leading-none select-none tracking-tighter text-[#37261A]/[0.038] dark:text-[#F5F2EB]/[0.035] will-change-transform"
        style={{
          fontFeatureSettings: '"tnum" 1',
          transform: `translate3d(0, ${parallaxY}px, 0) scale(${parallaxScale})`,
        }}
      >
        {numeral}
      </div>
    </div>
  );
}

export default GhostWatermarkNumerals;
