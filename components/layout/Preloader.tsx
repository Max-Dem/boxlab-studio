"use client";

import { useCallback, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { useScene } from "@/context/SceneContext";

export default function Preloader() {
  const { completeIntro } = useScene();
  const rootRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();

    try {
      sessionStorage.setItem("boxlab_intro_seen", "1");
    } catch {
      // Storage can be unavailable in private contexts.
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      getLenis()?.start();
      completeIntro();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        getLenis()?.start();
        completeIntro();
      },
    });
    tl.to(contentRef.current, { y: -50, opacity: 0, duration: 0.42, ease: "power3.in" })
      .to(leftRef.current, { xPercent: -100, duration: 0.92, ease: "boxSharp" }, "-=0.12")
      .to(rightRef.current, { xPercent: 100, duration: 0.92, ease: "boxSharp" }, "<");
  }, [completeIntro]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("boxlab_intro_seen") === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      finishedRef.current = true;
      completeIntro();
      return;
    }

    getLenis()?.stop();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const counter = { value: 0 };
    const tl = gsap.timeline();
    timelineRef.current = tl;

    if (reduced) {
      counter.value = 100;
      if (counterRef.current) counterRef.current.textContent = "100";
      tl.call(finish, undefined, 0.2);
      return () => {
        tl.kill();
      };
    }

    tl.to(counter, {
      value: 100,
      duration: 1.75,
      ease: "power2.inOut",
      onUpdate: () => {
        const rounded = Math.min(100, Math.round(counter.value));
        if (counterRef.current) counterRef.current.textContent = String(rounded).padStart(3, "0");
      },
    })
      .to(barRef.current, { scaleX: 1, duration: 1.75, ease: "power2.inOut" }, 0)
      .to(emblemRef.current, { rotation: 135, scale: 1.15, duration: 1.75, ease: "power2.inOut" }, 0)
      .call(finish, undefined, "+=0.12");

    const onMove = (event: MouseEvent) => {
      if (!emblemRef.current || finishedRef.current) return;
      const x = (event.clientX / window.innerWidth - 0.5) * 28;
      const y = (event.clientY / window.innerHeight - 0.5) * -28;
      gsap.to(emblemRef.current, { rotationX: y, rotationY: x, duration: 0.5, overwrite: "auto" });
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      tl.kill();
      window.removeEventListener("mousemove", onMove);
    };
  }, [completeIntro, finish]);

  return (
    <div ref={rootRef} className="fixed inset-0 z-[300]" role="status" aria-live="polite" aria-label="Загрузка BoxLab">
      <div ref={leftRef} className="absolute inset-y-0 left-0 w-1/2 bg-[#070709]" />
      <div ref={rightRef} className="absolute inset-y-0 right-0 w-1/2 border-l border-[#CCFF00]/25 bg-[#070709]" />

      <div ref={contentRef} className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-start justify-between text-xs text-[#A2A4AE]">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#F2F3F0]">
            <span className="inline-block h-3 w-3 bg-[#CCFF00]" />
            <span>BoxLab</span>
          </div>
          <button
            type="button"
            onClick={finish}
            className="pointer-events-auto min-h-11 border border-white/15 px-4 text-xs font-medium text-[#D8DAE2] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
          >
            Пропустить
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="relative flex h-40 w-40 items-center justify-center" style={{ perspective: "700px" }}>
            <div ref={emblemRef} className="relative h-24 w-24 border border-[#CCFF00]">
              <div className="absolute inset-3 border border-white/30" />
              <div className="absolute left-1/2 top-0 h-full w-[1px] bg-[#CCFF00]/30" />
              <div className="absolute left-0 top-1/2 h-[1px] w-full bg-[#CCFF00]/30" />
            </div>
          </div>
        </div>

        <div>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#CCFF00]">Готовим 3D-сцену</p>
              <p className="mt-2 max-w-sm text-sm text-[#A2A4AE]">Загружаем материалы и свет. Обычно это занимает пару секунд.</p>
            </div>
            <span
              ref={counterRef}
              className="font-display text-[clamp(4.5rem,15vw,11rem)] font-bold leading-[0.8] tracking-[-0.04em] text-[#F2F3F0] tabular-nums"
            >
              000
            </span>
          </div>
          <div className="mt-6 h-[2px] w-full overflow-hidden bg-white/10">
            <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-[#CCFF00]" />
          </div>
        </div>
      </div>
    </div>
  );
}
