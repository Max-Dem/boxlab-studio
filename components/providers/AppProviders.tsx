"use client";

import dynamic from "next/dynamic";
import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { SceneProvider, useScene } from "@/context/SceneContext";
import { TransitionProvider } from "@/context/TransitionContext";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenisInstance } from "@/lib/lenis";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Preloader from "@/components/layout/Preloader";
import CustomCursor from "@/components/ui/CustomCursor";

const StudioCanvas = dynamic(() => import("@/components/three/StudioCanvas"), {
  ssr: false,
  loading: () => null,
});

function SmoothScrollEngine() {
  const { introComplete } = useScene();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });
    setLenisInstance(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!introComplete) html.style.overflow = "hidden";
    else html.style.overflow = "";
    return () => {
      html.style.overflow = "";
    };
  }, [introComplete]);

  return null;
}

function RoutePulseBridge() {
  const pathname = usePathname();
  const { triggerPulse } = useScene();

  useEffect(() => {
    triggerPulse();
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => clearTimeout(refresh);
  }, [pathname, triggerPulse]);

  return null;
}

function Shell({ children }: { children: ReactNode }) {
  const { introComplete } = useScene();

  return (
    <>
      <SmoothScrollEngine />
      <RoutePulseBridge />
      <StudioCanvas />
      <div className="grid-guides" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="noise-overlay noise-layer" aria-hidden="true" />
      <Header />
      <main id="main-content" className="relative z-10 min-h-screen">
        {children}
      </main>
      <Footer />
      {!introComplete && <Preloader />}
      <CustomCursor />
    </>
  );
}

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SceneProvider>
      <TransitionProvider>
        <Shell>{children}</Shell>
      </TransitionProvider>
    </SceneProvider>
  );
}
