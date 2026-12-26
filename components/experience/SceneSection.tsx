"use client";

import React from "react";

interface SceneSectionProps {
  id: string;
  index: number;
  className?: string;
  background?: string;
  children: React.ReactNode;
}

export function SceneSection({
  id,
  index,
  className = "",
  background = "bg-transparent",
  children,
}: SceneSectionProps) {
  return (
    <div
      data-scene-id={id}
      data-scene-index={index}
      className={`w-full h-full flex items-center justify-center relative overflow-y-auto overflow-x-hidden ${background} ${className}`}
    >
      {children}
    </div>
  );
}
