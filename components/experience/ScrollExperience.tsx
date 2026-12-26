"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import gsap from "gsap";
import AmbientSpatialCanvas from "./AmbientSpatialCanvas";

interface ScrollExperienceProps {
  activeScene: number;
  onSceneChange: (sceneIndex: number, progress: number) => void;
  children: React.ReactNode[];
}

const TOTAL_SCENES = 6;
const MAX_SCENE = TOTAL_SCENES - 1; // 5

interface SceneMeta {
  prefix: string;
  copySelector: string;
  subSelector?: string;
  subPreset?: gsap.TweenVars;
}

const SCENE_CONFIGS: SceneMeta[] = [
  {
    prefix: "business",
    copySelector: ".scene-business-label, .scene-business-subline, .scene-business-meta, .scene-business-cta",
    subSelector: ".scene-business-metric-primary, .scene-business-metric-slot, .scene-business-metric-staff",
    subPreset: { y: 16, scale: 0.95, opacity: 0 },
  },
  {
    prefix: "customer",
    copySelector: ".scene-customer-label, .scene-customer-subline, .scene-customer-meta, .scene-customer-cta",
    subSelector: "[class*='scene-customer-step-']",
    subPreset: { x: 22, opacity: 0 },
  },
  {
    prefix: "staff",
    copySelector: ".scene-staff-label, .scene-staff-subline, .scene-staff-meta, .scene-staff-cta",
    subSelector: "[class*='scene-staff-item-'], .scene-staff-timeline",
    subPreset: { x: 22, opacity: 0 },
  },
  {
    prefix: "control",
    copySelector: ".scene-control-label, .scene-control-subline, .scene-control-meta, .scene-control-cta",
    subSelector: "[class*='scene-control-metric-'], .scene-control-chart",
    subPreset: { y: 16, scale: 0.95, opacity: 0 },
  },
  {
    prefix: "system",
    copySelector: ".scene-system-label, .scene-system-subline, .scene-system-meta, .scene-system-cta",
    subSelector: "[class*='scene-system-mod-']",
    subPreset: { scale: 0.88, opacity: 0 },
  },
  {
    prefix: "platform",
    // PlatformScene places .scene-platform-cta on the right panel itself, so exclude it here to avoid tween conflict
    copySelector: ".scene-platform-label, .scene-platform-subline, .scene-platform-meta",
  },
];

export default function ScrollExperience({
  activeScene,
  onSceneChange,
  children,
}: ScrollExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stageBgRef = useRef<HTMLDivElement>(null);
  const sceneLayersRef = useRef<(HTMLDivElement | null)[]>([]);

  const [reducedMotion, setReducedMotion] = useState(false);

  const currentSceneRef = useRef(0);
  const isLockedRef = useRef(false);
  const lockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelDeltaAccumRef = useRef(0);
  const wheelResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWheelDirRef = useRef(0);
  const lastProgressEmitRef = useRef(0);
  const animatorRef = useRef({ time: 0 });
  const scrollProgressRef = useRef(0); // Read directly by AmbientSpatialCanvas at 60-120fps
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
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

  const q = (el: HTMLElement | undefined, selector: string) => {
    if (!el) return null;
    const found = el.querySelectorAll(selector);
    return found.length > 0 ? found : null;
  };

  const clearLockTimeout = useCallback(() => {
    if (lockTimeoutRef.current) {
      clearTimeout(lockTimeoutRef.current);
      lockTimeoutRef.current = null;
    }
  }, []);

  // Allow native scrolling inside scrollable ancestors (e.g., AI Concierge chat or overflowing mobile scene)
  const findScrollableAncestor = (target: EventTarget | null, deltaY: number): HTMLElement | null => {
    let el = target instanceof HTMLElement ? target : null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.dataset.allowScroll === "true") return el;
      const style = window.getComputedStyle(el);
      const overflowY = style.overflowY;
      const isScrollable =
        (overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 2;
      if (isScrollable) {
        const atTop = el.scrollTop <= 1;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((deltaY > 0 && !atBottom) || (deltaY < 0 && !atTop) || deltaY === 0) {
          return el;
        }
      }
      el = el.parentElement;
    }
    return null;
  };

  // Decoupled single-stage stepper engine with calm, cinematic pacing so every
  // flip transition and 3D character movement reads smoothly and clearly.
  const goToScene = useCallback(
    (targetIndex: number, customDuration?: number, force = false) => {
      const target = Math.max(0, Math.min(MAX_SCENE, targetIndex));
      if (!force && target === currentSceneRef.current) return;

      const masterTl = masterTlRef.current;
      if (!masterTl) return;

      const duration = customDuration ?? (reducedMotion ? 1.15 : 1.95);

      clearLockTimeout();
      isLockedRef.current = true;
      currentSceneRef.current = target;
      const targetTime = target * 1.0;

      // Immediately announce the target scene so background numerals & SceneNav flip in sync
      onSceneChangeRef.current(target, animatorRef.current.time / MAX_SCENE);

      gsap.killTweensOf(animatorRef.current);
      gsap.to(animatorRef.current, {
        time: targetTime,
        duration,
        ease: "power2.inOut",
        onUpdate: () => {
          const t = animatorRef.current.time;
          masterTl.time(t);
          const p = t / MAX_SCENE;
          scrollProgressRef.current = p;

          const now = performance.now();
          if (now - lastProgressEmitRef.current > 55) {
            lastProgressEmitRef.current = now;
            onSceneChangeRef.current(target, p);
          }
        },
        onComplete: () => {
          const finalP = targetTime / MAX_SCENE;
          masterTl.time(targetTime);
          scrollProgressRef.current = finalP;
          onSceneChangeRef.current(target, finalP);
          lockTimeoutRef.current = setTimeout(() => {
            isLockedRef.current = false;
            wheelDeltaAccumRef.current = 0;
          }, reducedMotion ? 140 : 220);
        },
      });
    },
    [clearLockTimeout, reducedMotion]
  );

  // Sync external activeScene prop (e.g., from SceneNav dots or "Scroll to explore OS" button)
  useEffect(() => {
    if (activeScene !== currentSceneRef.current) {
      goToScene(activeScene, undefined, true);
    }
  }, [activeScene, goToScene]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const layers = sceneLayersRef.current.filter(Boolean) as HTMLDivElement[];
    if (layers.length < 2) return;

    const headRot = reducedMotion ? 0 : 22;
    const copyRot = reducedMotion ? 0 : 18;
    const panelRot = reducedMotion ? 0 : 72;

    const ctx = gsap.context(() => {
      // -------------------------------------------------------------
      // 1. INITIAL RESTING STATE — SCENE 0 VISIBLE, SCENES 1..5 STAGED
      // -------------------------------------------------------------
      gsap.set(layers[0], { opacity: 1, pointerEvents: "auto", zIndex: 20 });

      for (let i = 1; i < layers.length; i++) {
        const layer = layers[i];
        const cfg = SCENE_CONFIGS[i];
        if (!cfg) continue;

        gsap.set(layer, { opacity: 0, pointerEvents: "none", zIndex: 10 });

        const headLines = q(layer, `[class*='scene-${cfg.prefix}-head-line-']`);
        if (headLines) {
          gsap.set(headLines, {
            y: reducedMotion ? 14 : 34,
            rotationY: headRot,
            opacity: 0,
            transformPerspective: 1200,
            transformOrigin: "left center",
          });
        }

        const copy = q(layer, cfg.copySelector);
        if (copy) {
          gsap.set(copy, {
            x: reducedMotion ? -10 : -24,
            rotationY: copyRot,
            opacity: 0,
            transformPerspective: 1200,
            transformOrigin: "left center",
          });
        }

        const panelWrap = q(layer, `.scene-${cfg.prefix}-panel-wrapper`);
        if (panelWrap) {
          gsap.set(panelWrap, {
            rotationY: -panelRot,
            scale: reducedMotion ? 0.97 : 0.9,
            y: 16,
            opacity: 0,
            transformPerspective: 1400,
            transformOrigin: "center center",
          });
        }

        const glow = q(layer, `.scene-${cfg.prefix}-glow`);
        if (glow) {
          gsap.set(glow, { scale: 0.82, opacity: 0 });
        }

        if (cfg.subSelector && cfg.subPreset) {
          const subItems = q(layer, cfg.subSelector);
          if (subItems) gsap.set(subItems, cfg.subPreset);
        }
      }

      // Restore current scene position on Strict Mode remounts or resize
      const initialScene = Math.max(0, Math.min(MAX_SCENE, currentSceneRef.current));
      animatorRef.current.time = initialScene * 1.0;
      scrollProgressRef.current = initialScene / MAX_SCENE;

      // -------------------------------------------------------------
      // 2. PAUSED MASTER FLIP TIMELINE (5.0s Total Duration)
      // Each integer step (i -> i+1) cleanly flips out the left text
      // & right dialogue box, swaps the active layer, and flips in the
      // incoming category's left text & right dialogue box.
      // -------------------------------------------------------------
      const masterTl = gsap.timeline({ paused: true });
      masterTlRef.current = masterTl;

      // Ensure full 5.0 timeline span
      masterTl.to({}, { duration: MAX_SCENE }, 0);

      // Scene 0 "Scroll to explore OS" cue exits smoothly on transition out
      const bScroll = q(layers[0], ".scene-business-scroll");
      if (bScroll) {
        masterTl.to(bScroll, { opacity: 0, y: 18, duration: 0.18, ease: "power2.in" }, 0.0);
      }

      for (let i = 0; i < MAX_SCENE; i++) {
        const fromLayer = layers[i];
        const toLayer = layers[i + 1];
        const fromCfg = SCENE_CONFIGS[i];
        const toCfg = SCENE_CONFIGS[i + 1];
        if (!fromLayer || !toLayer || !fromCfg || !toCfg) continue;

        const base = i * 1.0;

        // --- OUTGOING SCENE FLIP OUT (base + 0.02 -> base + 0.38) ---
        // Leaves a brief visual breathing window (0.38 -> 0.50) so the 3D character movement reads clearly
        const exitHead = q(fromLayer, `[class*='scene-${fromCfg.prefix}-head-line-']`);
        if (exitHead) {
          masterTl.to(
            exitHead,
            {
              x: reducedMotion ? -14 : -36,
              y: -18,
              rotationY: -headRot,
              opacity: 0,
              transformPerspective: 1200,
              transformOrigin: "left center",
              duration: 0.3,
              ease: "power2.in",
              stagger: 0.035,
              immediateRender: false,
            },
            base + 0.02
          );
        }

        const exitCopy = q(fromLayer, fromCfg.copySelector);
        if (exitCopy) {
          masterTl.to(
            exitCopy,
            {
              x: reducedMotion ? -10 : -28,
              rotationY: -copyRot,
              opacity: 0,
              transformPerspective: 1200,
              transformOrigin: "left center",
              duration: 0.28,
              ease: "power2.in",
              stagger: 0.03,
              immediateRender: false,
            },
            base + 0.04
          );
        }

        const exitPanel = q(fromLayer, `.scene-${fromCfg.prefix}-panel-wrapper`);
        if (exitPanel) {
          masterTl.to(
            exitPanel,
            {
              rotationY: panelRot,
              scale: reducedMotion ? 0.97 : 0.9,
              y: -14,
              opacity: 0,
              transformPerspective: 1400,
              transformOrigin: "center center",
              duration: 0.34,
              ease: "power2.in",
              immediateRender: false,
            },
            base + 0.02
          );
        }

        const exitGlow = q(fromLayer, `.scene-${fromCfg.prefix}-glow`);
        if (exitGlow) {
          masterTl.to(
            exitGlow,
            { scale: 0.85, opacity: 0, duration: 0.26, ease: "power2.in", immediateRender: false },
            base + 0.02
          );
        }

        masterTl.to(fromLayer, { opacity: 0, duration: 0.1, immediateRender: false }, base + 0.32);
        masterTl.set(fromLayer, { pointerEvents: "none", zIndex: 10 }, base + 0.42);

        // --- INCOMING SCENE FLIP IN (base + 0.48 -> base + 0.96) ---
        masterTl.set(toLayer, { pointerEvents: "auto", zIndex: 20 }, base + 0.48);
        masterTl.to(toLayer, { opacity: 1, duration: 0.14, immediateRender: false }, base + 0.48);

        const enterHead = q(toLayer, `[class*='scene-${toCfg.prefix}-head-line-']`);
        if (enterHead) {
          masterTl.to(
            enterHead,
            {
              y: 0,
              x: 0,
              rotationY: 0,
              opacity: 1,
              duration: 0.42,
              ease: "power3.out",
              stagger: 0.055,
              immediateRender: false,
            },
            base + 0.50
          );
        }

        const enterCopy = q(toLayer, toCfg.copySelector);
        if (enterCopy) {
          masterTl.to(
            enterCopy,
            {
              x: 0,
              y: 0,
              rotationY: 0,
              scale: 1,
              opacity: 1,
              duration: 0.38,
              ease: "power3.out",
              stagger: 0.045,
              immediateRender: false,
            },
            base + 0.52
          );
        }

        const enterPanel = q(toLayer, `.scene-${toCfg.prefix}-panel-wrapper`);
        if (enterPanel) {
          masterTl.to(
            enterPanel,
            {
              rotationY: 0,
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.46,
              ease: "power3.out",
              immediateRender: false,
            },
            base + 0.48
          );
        }

        const enterGlow = q(toLayer, `.scene-${toCfg.prefix}-glow`);
        if (enterGlow) {
          masterTl.to(
            enterGlow,
            { scale: 1, opacity: 1, duration: 0.42, ease: "power2.out", immediateRender: false },
            base + 0.50
          );
        }

        if (toCfg.subSelector) {
          const enterSub = q(toLayer, toCfg.subSelector);
          if (enterSub) {
            masterTl.to(
              enterSub,
              {
                x: 0,
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.26,
                ease: "power2.out",
                stagger: toCfg.prefix === "system" ? 0.028 : 0.048,
                immediateRender: false,
              },
              base + 0.62
            );
          }
        }
      }

      if (currentSceneRef.current > 0) {
        masterTl.time(currentSceneRef.current * 1.0);
      }
    }, container);

    // -------------------------------------------------------------
    // 3. INTENTIONAL GESTURE LISTENERS (WHEEL, TOUCH, KEYBOARD)
    // -------------------------------------------------------------
    const handleWheel = (e: WheelEvent) => {
      const scrollable = findScrollableAncestor(e.target, e.deltaY);
      if (scrollable) return;

      let deltaY = e.deltaY;
      if (e.deltaMode === 1) deltaY *= 32;
      else if (e.deltaMode === 2) deltaY *= window.innerHeight;

      if (Math.abs(deltaY) < 1) return;

      e.preventDefault();

      if (isLockedRef.current) return;

      const dir = deltaY > 0 ? 1 : -1;
      if (dir !== lastWheelDirRef.current) {
        wheelDeltaAccumRef.current = 0;
        lastWheelDirRef.current = dir;
      }

      wheelDeltaAccumRef.current += deltaY;

      if (wheelResetTimeoutRef.current) clearTimeout(wheelResetTimeoutRef.current);
      wheelResetTimeoutRef.current = setTimeout(() => {
        wheelDeltaAccumRef.current = 0;
      }, 220);

      if (Math.abs(wheelDeltaAccumRef.current) < 28) return;
      wheelDeltaAccumRef.current = 0;

      if (dir > 0 && currentSceneRef.current < MAX_SCENE) {
        goToScene(currentSceneRef.current + 1);
      } else if (dir < 0 && currentSceneRef.current > 0) {
        goToScene(currentSceneRef.current - 1);
      }
    };

    let touchStartY = 0;
    let touchStartTarget: EventTarget | null = null;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartTarget = e.target;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isLockedRef.current) return;
      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY - touchEndY;
      if (Math.abs(diff) <= 45) return;

      const scrollable = findScrollableAncestor(touchStartTarget, diff);
      if (scrollable) return;

      if (diff > 0 && currentSceneRef.current < MAX_SCENE) {
        goToScene(currentSceneRef.current + 1);
      } else if (diff < 0 && currentSceneRef.current > 0) {
        goToScene(currentSceneRef.current - 1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        if (!isLockedRef.current && currentSceneRef.current < MAX_SCENE) {
          goToScene(currentSceneRef.current + 1);
        }
      } else if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
        if (!isLockedRef.current && currentSceneRef.current > 0) {
          goToScene(currentSceneRef.current - 1);
        }
      } else if (e.key === "Home") {
        e.preventDefault();
        goToScene(0, undefined, true);
      } else if (e.key === "End") {
        e.preventDefault();
        goToScene(MAX_SCENE, undefined, true);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      gsap.killTweensOf(animatorRef.current);
      clearLockTimeout();
      if (wheelResetTimeoutRef.current) clearTimeout(wheelResetTimeoutRef.current);
      ctx.revert();
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [reducedMotion, goToScene, clearLockTimeout]);

  // Single-Stage Locked Viewport — only left copy, right dialogue box, background numeral & 3D pose flip
  return (
    <div
      ref={containerRef}
      id="experience-container"
      className="relative w-full h-screen overflow-hidden select-none"
    >
      <div ref={stageRef} className="w-full h-full overflow-hidden relative">
        {/* Khadi / Espresso Noir Stage Background */}
        <div
          ref={stageBgRef}
          className="absolute inset-0 w-full h-full bg-[#DED9D0] dark:bg-[#18120D] -z-30 transition-colors duration-500"
        />

        {/* Persistent 3D Living Architectural Diorama Canvas */}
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
