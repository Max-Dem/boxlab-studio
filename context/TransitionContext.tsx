"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { normalizePath } from "@/lib/path";
import { useScene } from "./SceneContext";

interface TransitionContextValue {
  navigateTo: (href: string, label?: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { triggerPulse } = useScene();
  const [label, setLabel] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const barsRef = useRef<HTMLDivElement[]>([]);
  const busyRef = useRef(false);
  const pendingHrefRef = useRef<string | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const revealOverlay = useCallback(() => {
    if (!busyRef.current) return;
    busyRef.current = false;
    pendingHrefRef.current = null;
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);

    const root = rootRef.current;
    const bars = barsRef.current.filter(Boolean);
    if (!root) return;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
        setIsTransitioning(false);
        getLenis()?.start();
        document.body.style.overflow = "";
        ScrollTrigger.refresh();
      },
    });

    tl.to(labelRef.current, { yPercent: -120, opacity: 0, duration: 0.32, ease: "power2.in" }, 0)
      .to(bars, { scaleY: 0, duration: 0.72, stagger: 0.055, ease: "boxSharp" }, 0.08)
      .set(bars, { transformOrigin: "top" }, 0);

    getLenis()?.start();
    document.body.style.overflow = "";
    if (window.location.hash) {
      const hash = window.location.hash;
      setTimeout(() => {
        const target = document.querySelector(hash);
        if (target) getLenis()?.scrollTo(target as HTMLElement, { offset: -96 });
      }, 650);
    }
  }, []);

  useEffect(() => {
    if (!busyRef.current || !pendingHrefRef.current) return;
    const targetUrl = new URL(pendingHrefRef.current, window.location.origin);
    if (normalizePath(targetUrl.pathname) === normalizePath(pathname)) {
      const timer = setTimeout(revealOverlay, 180);
      return () => clearTimeout(timer);
    }
  }, [pathname, revealOverlay]);

  const navigateTo = useCallback(
    (href: string, nextLabel = "BoxLab") => {
      if (busyRef.current) return;
      const targetUrl = new URL(href, window.location.origin);
      if (normalizePath(targetUrl.pathname) === normalizePath(pathname) && targetUrl.search === window.location.search) {
        if (targetUrl.hash) {
          const target = document.querySelector(targetUrl.hash);
          if (target) getLenis()?.scrollTo(target as HTMLElement, { offset: -80 });
        } else {
          getLenis()?.scrollTo(0);
        }
        return;
      }

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      busyRef.current = true;
      pendingHrefRef.current = href;
      setLabel(nextLabel);
      setIsTransitioning(true);
      triggerPulse();

      if (reducedMotion) {
        getLenis()?.scrollTo(0, { immediate: true });
        router.push(href);
        setTimeout(revealOverlay, 60);
        return;
      }

      const root = rootRef.current;
      const bars = barsRef.current.filter(Boolean);
      if (!root) {
        router.push(href);
        setTimeout(revealOverlay, 200);
        return;
      }

      getLenis()?.stop();
      gsap.killTweensOf(bars);
      const tl = gsap.timeline();
      tl.set(root, { autoAlpha: 1, pointerEvents: "all" })
        .set(bars, { scaleY: 0, transformOrigin: "bottom" })
        .set(labelRef.current, { yPercent: 120, opacity: 0 })
        .to(bars, { scaleY: 1, duration: 0.58, stagger: 0.055, ease: "boxSharp" })
        .to(labelRef.current, { yPercent: 0, opacity: 1, duration: 0.36, ease: "power3.out" }, "-=0.22")
        .add(() => {
          getLenis()?.scrollTo(0, { immediate: true });
          router.push(href);
          fallbackTimerRef.current = setTimeout(revealOverlay, 2400);
        }, "-=0.08");
    },
    [pathname, router, revealOverlay, triggerPulse],
  );

  useEffect(() => {
    const onPopState = () => {
      if (busyRef.current) return;
      triggerPulse();
      getLenis()?.scrollTo(0, { immediate: true });
      ScrollTrigger.refresh();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [triggerPulse]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  const value = useMemo(() => ({ navigateTo, isTransitioning }), [navigateTo, isTransitioning]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        ref={rootRef}
        aria-hidden={!isTransitioning}
        className="fixed inset-0 z-[180] pointer-events-none invisible opacity-0"
      >
        <div className="absolute inset-0 flex">
          {[0, 1, 2, 3, 4].map((index) => (
            <div
              key={index}
              ref={(element) => {
                if (element) barsRef.current[index] = element;
              }}
              className="h-full flex-1 border-r border-[#CCFF00]/15 bg-[#0A0B0D] scale-y-0 will-change-transform"
            />
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="overflow-hidden">
            <span
              ref={labelRef}
              className="font-display-ru block text-2xl font-bold tracking-[-0.02em] text-[#F4F5F7] opacity-0 sm:text-4xl"
            >
              {label}
            </span>
          </div>
          <div className="h-[2px] w-40 overflow-hidden bg-white/10">
            <div className={`h-full w-full origin-left bg-[#CCFF00] transition-transform duration-700 ${isTransitioning ? "scale-x-100" : "scale-x-0"}`} />
          </div>
          <span className="text-xs text-[#CCFF00]">BoxLab</span>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

export function useTransition() {
  const context = useContext(TransitionContext);
  if (!context) throw new Error("useTransition must be used within TransitionProvider");
  return context;
}
