"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState<"default" | "link" | "label">("default");

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const wide = window.innerWidth >= 1024;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && wide && !reduced);
  }, []);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;
    const cursor = cursorRef.current;
    gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.22, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.22, ease: "power3.out" });
    let visible = false;

    const onMove = (event: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.to(cursor, { autoAlpha: 1, duration: 0.2 });
      }
      xTo(event.clientX);
      yTo(event.clientY);
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const labelled = target.closest<HTMLElement>("[data-cursor-text]");
      if (labelled) {
        setLabel(labelled.dataset.cursorText || "ОТКРЫТЬ");
        setMode("label");
        return;
      }
      if (target.closest("a, button, input[type='range'], [role='button']")) {
        setMode("link");
        return;
      }
      setMode("default");
      setLabel("");
    };

    const onOut = (event: MouseEvent) => {
      if (!event.relatedTarget) {
        visible = false;
        gsap.to(cursor, { autoAlpha: 0, duration: 0.2 });
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      gsap.killTweensOf(cursor);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;
    const size = mode === "label" ? 104 : mode === "link" ? 48 : 20;
    gsap.to(cursorRef.current, {
      width: size,
      height: size,
      backgroundColor: mode === "label" ? "#CCFF00" : mode === "link" ? "rgba(204,255,0,0.14)" : "rgba(204,255,0,0.06)",
      borderColor: mode === "default" ? "rgba(204,255,0,0.65)" : "#CCFF00",
      duration: 0.28,
      ease: "back.out(1.8)",
    });
  }, [mode, enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[260] flex h-5 w-5 items-center justify-center rounded-full border opacity-0"
    >
      <span
        className={`select-none px-2 text-center font-mono text-[10px] font-bold uppercase leading-tight tracking-wider text-[#070709] transition-opacity duration-150 ${
          mode === "label" && label ? "opacity-100" : "opacity-0"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
