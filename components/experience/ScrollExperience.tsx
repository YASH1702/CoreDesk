"use client";

import React, { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import AmbientSpatialCanvas from "./AmbientSpatialCanvas";

interface ScrollExperienceProps {
  activeScene: number;
  onSceneChange: (sceneIndex: number, progress: number) => void;
  children: React.ReactNode[];
}

const TOTAL_SCENES = 6;
const MAX_TIME = TOTAL_SCENES - 1; // 5.0 (0 -> 5)

export default function ScrollExperience({
  onSceneChange,
  children,
}: ScrollExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stageBgRef = useRef<HTMLDivElement>(null);
  const sceneLayersRef = useRef<(HTMLDivElement | null)[]>([]);

  const [reducedMotion, setReducedMotion] = useState(false);

  // Mutable live refs for 60-120fps continuous scrub with zero React re-render storms
  const scrollProgressRef = useRef(0); // 0 -> 1 read directly by AmbientSpatialCanvas
  const targetTimeRef = useRef(0); // 0 -> 5 from window.scrollY
  const currentTimeRef = useRef(0); // 0 -> 5 smoothly damped toward targetTimeRef
  const lastReportedSceneRef = useRef(0);
  const lastEmitMsRef = useRef(0);
  const onSceneChangeRef = useRef(onSceneChange);

  useEffect(() => {
    onSceneChangeRef.current = onSceneChange;
  }, [onSceneChange]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  // Safe selector helper
  const q = (el: HTMLElement | undefined, selector: string) => {
    if (!el) return null;
    const found = el.querySelectorAll(selector);
    return found.length > 0 ? found : null;
  };

  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;

    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const layers = sceneLayersRef.current.filter(Boolean) as HTMLDivElement[];
    if (layers.length < 2) return;

    const ctx = gsap.context(() => {
      // -------------------------------------------------------------
      // 1. INITIAL RESTING STATE — SCENE 0 VISIBLE, SCENES 1..5 STAGED
      // -------------------------------------------------------------
      gsap.set(layers[0], { opacity: 1, pointerEvents: "auto", zIndex: 20 });
      for (let i = 1; i < layers.length; i++) {
        gsap.set(layers[i], { opacity: 0, pointerEvents: "none", zIndex: 10 });
      }

      // Reusable continuous parallax scene builder (zero dead zones)
      const wireScene = (
        layer: HTMLDivElement | undefined,
        prefix: string,
        center: number,
        subSelector?: string,
        subPreset: gsap.TweenVars = { y: 36, x: 24, opacity: 0, scale: 0.94 }
      ) => {
        if (!layer) return;

        const isFirst = center === 0;
        const isLast = center === MAX_TIME;

        // Time windows overlap continuously so elements ALWAYS move on every scroll tick
        const enterStart = Math.max(0, center - 0.72);
        const enterEnd = center - 0.04;
        const exitStart = center + 0.04;
        const exitEnd = Math.min(MAX_TIME, center + 0.72);

        const label = q(layer, `.scene-${prefix}-label`);
        const headLines = q(layer, `[class*='scene-${prefix}-head-line-']`);
        const subline = q(layer, `.scene-${prefix}-subline`);
        const meta = q(layer, `.scene-${prefix}-meta`);
        const cta = q(layer, `.scene-${prefix}-cta`);
        const panelWrap = q(layer, `.scene-${prefix}-panel-wrapper`);
        const glow = q(layer, `.scene-${prefix}-glow`);
        const subItems = subSelector ? q(layer, subSelector) : null;

        // Entrance from off-axis with layered 3D perspective depth
        if (!isFirst) {
          gsap.set(layer, { opacity: 0, pointerEvents: "none", zIndex: 10 });
          if (label) gsap.set(label, { y: 30, x: -24, opacity: 0 });
          if (headLines) gsap.set(headLines, { y: 68, x: -20, opacity: 0 });
          if (subline) gsap.set(subline, { y: 48, x: -16, opacity: 0 });
          if (meta) gsap.set(meta, { y: 34, opacity: 0 });
          if (cta) gsap.set(cta, { y: 32, scale: 0.92, opacity: 0 });
          if (panelWrap) {
            gsap.set(panelWrap, {
              y: 90,
              x: 60,
              scale: 0.88,
              rotationY: -12,
              rotationX: 6,
              opacity: 0,
              transformPerspective: 1200,
            });
          }
          if (glow) gsap.set(glow, { scale: 0.75, x: -30, y: 40, opacity: 0 });
          if (subItems) gsap.set(subItems, subPreset);

          // Layer visibility & pointer events
          masterTl.set(layer, { pointerEvents: "auto", zIndex: 20 }, enterStart + 0.06);
          masterTl.to(layer, { opacity: 1, duration: 0.16, ease: "none" }, enterStart + 0.06);

          // Headline & copy multi-speed glide in
          if (label) {
            masterTl.to(label, { y: 0, x: 0, opacity: 1, duration: enterEnd - enterStart, ease: "none" }, enterStart);
          }
          if (headLines) {
            masterTl.to(
              headLines,
              { y: 0, x: 0, opacity: 1, duration: (enterEnd - enterStart) * 0.88, stagger: 0.05, ease: "none" },
              enterStart + 0.04
            );
          }
          if (subline) {
            masterTl.to(subline, { y: 0, x: 0, opacity: 1, duration: (enterEnd - enterStart) * 0.9, ease: "none" }, enterStart + 0.07);
          }
          if (meta) {
            masterTl.to(meta, { y: 0, opacity: 1, duration: (enterEnd - enterStart) * 0.82, ease: "none" }, enterStart + 0.12);
          }
          if (cta) {
            masterTl.to(cta, { y: 0, scale: 1, opacity: 1, duration: (enterEnd - enterStart) * 0.78, ease: "none" }, enterStart + 0.15);
          }

          // 3D Product UI Panel glide in
          if (panelWrap) {
            masterTl.to(
              panelWrap,
              {
                y: 0,
                x: 0,
                scale: 1,
                rotationY: 0,
                rotationX: 0,
                opacity: 1,
                duration: enterEnd - enterStart,
                ease: "none",
              },
              enterStart + 0.02
            );
          }
          // Counter-parallax ambient glow
          if (glow) {
            masterTl.to(glow, { scale: 1, x: 0, y: 0, opacity: 1, duration: enterEnd - enterStart, ease: "none" }, enterStart);
          }
          // Staggered inner cards / steps / metrics / modules (always finishes cleanly before enterEnd)
          if (subItems) {
            const subStart = enterStart + 0.16;
            const subWindow = Math.max(0.24, enterEnd - subStart);
            const subStagger =
              subItems.length > 1
                ? Math.min(0.045, (subWindow * 0.45) / (subItems.length - 1))
                : 0;
            const subDuration = Math.max(0.16, subWindow - subStagger * (subItems.length - 1));
            masterTl.to(
              subItems,
              { y: 0, x: 0, scale: 1, opacity: 1, duration: subDuration, stagger: subStagger, ease: "none" },
              subStart
            );
          }
        }

        // Continuous exit parallax out with opposing 3D tilt (every scroll pixel moves it)
        if (!isLast) {
          if (label) {
            masterTl.to(label, { y: -38, x: -28, opacity: 0, duration: exitEnd - exitStart, ease: "none" }, exitStart);
          }
          if (headLines) {
            masterTl.to(
              headLines,
              { y: -62, x: -42, opacity: 0, duration: (exitEnd - exitStart) * 0.88, stagger: 0.045, ease: "none" },
              exitStart
            );
          }
          if (subline) {
            masterTl.to(subline, { y: -46, x: -34, opacity: 0, duration: (exitEnd - exitStart) * 0.9, ease: "none" }, exitStart + 0.03);
          }
          if (meta) {
            masterTl.to(meta, { y: -28, x: -22, opacity: 0, duration: (exitEnd - exitStart) * 0.8, ease: "none" }, exitStart + 0.05);
          }
          if (cta) {
            masterTl.to(cta, { y: -34, x: -24, scale: 0.94, opacity: 0, duration: (exitEnd - exitStart) * 0.8, ease: "none" }, exitStart + 0.04);
          }
          if (panelWrap) {
            masterTl.to(
              panelWrap,
              {
                y: -85,
                x: 52,
                scale: 0.9,
                rotationY: 11,
                rotationX: -5,
                opacity: 0,
                duration: exitEnd - exitStart,
                ease: "none",
              },
              exitStart
            );
          }
          if (glow) {
            masterTl.to(glow, { scale: 1.18, x: 35, y: -45, opacity: 0, duration: exitEnd - exitStart, ease: "none" }, exitStart);
          }
          if (subItems) {
            masterTl.to(
              subItems,
              { y: -24, x: 18, opacity: 0, duration: 0.34, stagger: 0.03, ease: "none" },
              exitStart + 0.02
            );
          }

          masterTl.to(layer, { opacity: 0, duration: 0.14, ease: "none" }, exitEnd - 0.14);
          masterTl.set(layer, { pointerEvents: "none", zIndex: 10 }, exitEnd);
        }
      };

      // -------------------------------------------------------------
      // 2. MASTER CONTINUOUS TIMELINE (0.0 -> 5.0, SCRUBBED BY SCROLL)
      // -------------------------------------------------------------
      const masterTl = gsap.timeline({ paused: true });

      // Anchor timeline full length cleanly at 5.0
      masterTl.to({}, { duration: MAX_TIME }, 0);

      // Scene 0 scroll-down cue reacts immediately on the very first pixel of scroll
      const bScroll = q(layers[0], ".scene-business-scroll");
      if (bScroll) {
        masterTl.to(bScroll, { y: 38, opacity: 0, scale: 0.9, duration: 0.32, ease: "none" }, 0.0);
      }

      // Wire all 6 scenes with staggered sub-component parallax
      wireScene(
        layers[0],
        "business",
        0,
        ".scene-business-metric-primary, .scene-business-metric-slot, .scene-business-metric-staff"
      );
      wireScene(
        layers[1],
        "customer",
        1,
        "[class*='scene-customer-step-']",
        { x: 42, y: 12, opacity: 0, scale: 0.96 }
      );
      wireScene(
        layers[2],
        "staff",
        2,
        "[class*='scene-staff-item-'], .scene-staff-timeline",
        { x: 38, y: 16, opacity: 0, scale: 0.96 }
      );
      wireScene(
        layers[3],
        "control",
        3,
        "[class*='scene-control-metric-'], .scene-control-chart",
        { y: 32, x: 0, opacity: 0, scale: 0.92 }
      );
      wireScene(
        layers[4],
        "system",
        4,
        "[class*='scene-system-mod-']",
        { y: 24, x: 0, scale: 0.82, opacity: 0 }
      );
      wireScene(layers[5], "platform", 5);

      // Compute native scroll progress from container offset & height
      const updateTargetFromScroll = () => {
        const maxScroll = Math.max(1, container.offsetHeight - window.innerHeight);
        const raw = (window.scrollY - container.offsetTop) / maxScroll;
        const clamped = Math.max(0, Math.min(1, raw));
        targetTimeRef.current = clamped * MAX_TIME;
      };

      // Sync immediately on mount (preserves scroll position across refreshes/hot-reloads)
      updateTargetFromScroll();
      currentTimeRef.current = targetTimeRef.current;
      scrollProgressRef.current = currentTimeRef.current / MAX_TIME;
      masterTl.time(currentTimeRef.current);

      const initialScene = Math.round(currentTimeRef.current);
      lastReportedSceneRef.current = initialScene;
      onSceneChangeRef.current(initialScene, scrollProgressRef.current);

      // Smooth damped scrub loop — follows every pixel of scroll forward & backward
      let rafId = 0;
      const tick = () => {
        rafId = requestAnimationFrame(tick);

        const diff = targetTimeRef.current - currentTimeRef.current;
        if (Math.abs(diff) > 0.0004) {
          // Responsive damped inertia: feels physically coupled to every wheel/trackpad tick
          currentTimeRef.current += diff * 0.14;
        } else if (diff !== 0) {
          currentTimeRef.current = targetTimeRef.current;
        } else {
          return;
        }

        const t = currentTimeRef.current;
        const p = t / MAX_TIME;

        // Directly scrub GSAP master timeline & WebGL ref at 60-120fps (zero React overhead)
        masterTl.time(t);
        scrollProgressRef.current = p;

        // Emit lightweight React updates when active scene flips or every ~45ms for UI nav/numerals
        const sceneIdx = Math.max(0, Math.min(MAX_TIME, Math.round(t)));
        const now = performance.now();
        if (sceneIdx !== lastReportedSceneRef.current || now - lastEmitMsRef.current > 45) {
          lastReportedSceneRef.current = sceneIdx;
          lastEmitMsRef.current = now;
          onSceneChangeRef.current(sceneIdx, p);
        }
      };

      rafId = requestAnimationFrame(tick);

      window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
      window.addEventListener("resize", updateTargetFromScroll, { passive: true });

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", updateTargetFromScroll);
        window.removeEventListener("resize", updateTargetFromScroll);
      };
    }, container);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  // Reduced motion fallback (native stacked scroll)
  if (reducedMotion) {
    return (
      <div className="relative w-full">
        {React.Children.map(children, (child, index) => (
          <div key={index} className="min-h-screen w-full relative">
            {child}
          </div>
        ))}
      </div>
    );
  }

  // Native 600vh Scroll Track + Sticky 100vh Stage (continuous scrub on every scroll pixel)
  return (
    <div
      ref={containerRef}
      id="experience-container"
      className="relative w-full"
      style={{ height: `${TOTAL_SCENES * 100}vh` }}
    >
      {/* Sticky Viewport Stage */}
      <div
        ref={stageRef}
        className="sticky top-0 w-full h-screen overflow-hidden"
      >
        {/* Dynamic Khadi / Espresso Noir Stage Background */}
        <div
          ref={stageBgRef}
          className="absolute inset-0 w-full h-full bg-[#DED9D0] dark:bg-[#18120D] -z-30 transition-colors duration-500"
        />

        {/* Persistent 3D Living Architectural Diorama Canvas (reads live ref every frame) */}
        <AmbientSpatialCanvas className="z-0" scrollProgressRef={scrollProgressRef} />

        {/* Scene Composition Layers */}
        {React.Children.map(children, (child, index) => (
          <div
            key={index}
            ref={(el) => {
              sceneLayersRef.current[index] = el;
            }}
            data-scene-layer={index}
            className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none z-10"
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
