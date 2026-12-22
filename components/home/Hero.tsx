"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { useScene } from "@/context/SceneContext";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Magnetic } from "@/components/ui/Magnetic";

export default function Hero() {
  const { introComplete } = useScene();
  const sectionRef = useRef<HTMLElement>(null);
  const linesRef = useRef<(HTMLSpanElement | null)[]>([]);
  const metaRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const lines = linesRef.current.filter(Boolean);
    const meta = metaRef.current.filter(Boolean);

    if (!introComplete) {
      gsap.set(lines, { yPercent: 115 });
      gsap.set(meta, { opacity: 0, y: 14 });
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(lines, { yPercent: 0 });
      gsap.set(meta, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "boxEase" } });
      tl.to(lines, { yPercent: 0, duration: 1.05, stagger: 0.09 }, 0.05).to(
        meta,
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.08 },
        0.3,
      );
    }, section);

    return () => ctx.revert();
  }, [introComplete]);

  const scrollToShowcase = () => {
    const element = document.getElementById("showcase");
    if (!element) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(element, { offset: 0 });
    else element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pb-8 pt-24 sm:pb-10 sm:pt-28">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,9,0.72)_0%,rgba(7,7,9,0.88)_38%,rgba(7,7,9,0.94)_100%)] sm:bg-[linear-gradient(90deg,rgba(7,7,9,0.94)_0%,rgba(7,7,9,0.84)_34%,rgba(7,7,9,0.16)_62%,rgba(7,7,9,0.2)_100%)]" />

      <div className="box-shell relative z-10">
        <div
          ref={(element) => {
            metaRef.current[0] = element;
          }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4 text-xs text-[#A2A4AE] sm:text-sm"
        >
          <span className="font-medium text-[#ECEEEA]">Студия дизайна, 3D и WebGL</span>
          <div className="flex items-center gap-6">
            <span>Минск</span>
            <span className="hidden sm:inline">Работаем по всему миру</span>
          </div>
        </div>

        <h1 className="mt-8 flex flex-col font-display-ru text-[clamp(2.95rem,7.1vw,7.3rem)] font-extrabold uppercase leading-[0.97] tracking-[-0.035em] sm:mt-10">
          <span className="block overflow-hidden pb-1">
            <span
              ref={(element) => {
                linesRef.current[0] = element;
              }}
              className="block text-[#F2F3F0] will-change-transform"
            >
              Форма
            </span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span
              ref={(element) => {
                linesRef.current[1] = element;
              }}
              className="text-outline block will-change-transform"
            >
              из света
            </span>
          </span>
          <span className="block overflow-hidden pb-2">
            <span
              ref={(element) => {
                linesRef.current[2] = element;
              }}
              className="block text-[#F2F3F0] will-change-transform"
            >
              и кода<span className="text-[#CCFF00]">.</span>
            </span>
          </span>
        </h1>
      </div>

      <div className="box-shell relative z-10 mt-8 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
        <div
          ref={(element) => {
            metaRef.current[1] = element;
          }}
          className="md:col-span-6 lg:col-span-5"
        >
          <p className="max-w-md text-base leading-relaxed text-[#D5D7DF] sm:text-lg">
            Собираем сайты и айдентику, в которых 3D-графика откликается на человека, а движение помогает понять продукт, а не просто украшает экран.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.2}>
              <TransitionLink
                href="/work"
                label="Открываем работы"
                cursorText="СМОТРЕТЬ"
                className="group inline-flex min-h-12 items-center gap-3 bg-[#CCFF00] px-6 text-sm font-semibold text-[#070709] transition-colors hover:bg-white"
              >
                <span>Смотреть работы</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </TransitionLink>
            </Magnetic>
            <TransitionLink
              href="/studio"
              label="Лаборатория шейдеров"
              className="inline-flex min-h-12 items-center border border-white/20 bg-[#070709]/45 px-5 text-sm font-medium text-[#F2F3F0] backdrop-blur-md transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
            >
              Лаборатория шейдеров
            </TransitionLink>
          </div>
        </div>

        <div
          ref={(element) => {
            metaRef.current[2] = element;
          }}
          className="md:col-span-4 md:col-start-9 md:justify-self-end lg:col-span-3 lg:col-start-10"
        >
          <button
            type="button"
            onClick={scrollToShowcase}
            aria-label="Прокрутить к избранным кейсам"
            className="group inline-flex min-h-11 items-center gap-3 bg-[#070709]/55 px-3 text-xs font-medium text-[#C9CBD4] backdrop-blur-md transition-colors hover:text-[#CCFF00]"
          >
            <span className="flex h-8 w-8 items-center justify-center border border-white/20 transition-colors group-hover:border-[#CCFF00]">
              <ArrowDown className="h-3.5 w-3.5 text-[#CCFF00] transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
            Избранные кейсы ниже
          </button>
        </div>
      </div>
    </section>
  );
}
