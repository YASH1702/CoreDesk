"use client";

import React from "react";
import { SCENES } from "@/constants/motion";

interface GhostWatermarkNumeralsProps {
  activeScene: number;
  scrollProgress?: number;
}

/**
 * GhostWatermarkNumerals
 * Monumental architectural display numerals that flip into place behind
 * the 3D diorama whenever the active scene category changes.
 */
export function GhostWatermarkNumerals({ activeScene }: GhostWatermarkNumeralsProps) {
  const currentScene = SCENES[activeScene] ?? SCENES[0];
  const numeral = currentScene.number ?? `0${activeScene + 1}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden select-none flex items-center justify-center"
      style={{ perspective: "1200px" }}
    >
      {/* Monumental Architectural Watermark Numeral */}
      <div
        key={numeral}
        className="watermark-numeral-flip font-serif font-black text-[36vw] leading-none select-none tracking-tighter text-[#37261A]/[0.05] dark:text-[#F5F2EB]/[0.045] will-change-transform translate-y-2 sm:translate-y-0"
        style={{
          fontFeatureSettings: '"tnum" 1',
        }}
      >
        {numeral}
      </div>
    </div>
  );
}

export default GhostWatermarkNumerals;
