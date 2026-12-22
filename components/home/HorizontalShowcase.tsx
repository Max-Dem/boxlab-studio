"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PROJECTS } from "@/data/projects";
import ShaderArtwork from "@/components/ui/ShaderArtwork";
import { TransitionLink } from "@/components/ui/TransitionLink";

export default function HorizontalShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(section.querySelectorAll("[data-showcase-card]"));
      const proxy = { skew: 0 };
      const skewSetter = gsap.quickSetter(cards, "skewX", "deg");

      const getDistance = () => Math.max(1, track.scrollWidth - window.innerWidth + 64);

      const horizontalTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getDistance()}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const velocitySkew = gsap.utils.clamp(-9, 9, self.getVelocity() / -320);
            if (Math.abs(velocitySkew) > Math.abs(proxy.skew)) {
              proxy.skew = velocitySkew;
              gsap.to(proxy, {
                skew: 0,
                duration: 0.75,
                ease: "power3.out",
                overwrite: true,
                onUpdate: () => skewSetter(proxy.skew),
              });
            }
          },
        },
      });

      return () => {
        horizontalTween.scrollTrigger?.kill(true);
        horizontalTween.kill();
      };
    });

    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  const featured = PROJECTS.filter((project) => project.featured);

  return (
    <section id="showcase" ref={sectionRef} className="relative overflow-hidden bg-[#070709]/80 py-20 backdrop-blur-[2px] lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="box-shell mb-10 flex flex-wrap items-end justify-between gap-6 lg:mb-12">
        <div>
          <p className="text-sm font-medium text-[#CCFF00]">Избранные проекты, 2025—2026</p>
          <h2 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-5xl">
            Последние кейсы студии
          </h2>
        </div>
        <div className="flex items-center gap-6">
          <span className="hidden text-sm text-[#A2A4AE] lg:inline">
            Листайте вниз — лента едет вбок
          </span>
          <TransitionLink
            href="/work"
            label="Все работы"
            className="inline-flex min-h-11 items-center gap-2 border border-white/15 px-4 text-sm font-medium text-[#F2F3F0] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
          >
            Все 6 проектов
            <ArrowUpRight className="h-4 w-4" />
          </TransitionLink>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pb-0"
      >
        <div ref={trackRef} className="flex w-max items-stretch gap-5 px-[var(--gutter)] sm:gap-8 lg:gap-10">
          {featured.map((project) => (
            <TransitionLink
              key={project.slug}
              href={`/work/${project.slug}`}
              label={project.title}
              cursorText="СМОТРЕТЬ"
              data-showcase-card="true"
              className="group flex w-[80vw] shrink-0 flex-col border border-white/10 bg-[#0E0F13]/90 p-3 backdrop-blur-md transition-colors duration-500 hover:border-[#CCFF00]/60 sm:w-[58vw] lg:w-[41vw] xl:w-[36vw]"
            >
              <div className="flex items-center justify-between px-2 pb-3 pt-1 text-xs text-[#A2A4AE]">
                <span>Проект {project.index}</span>
                <span className="font-mono tabular-nums text-[#E2E4EB]">{project.year}</span>
              </div>
              <ShaderArtwork project={project} className="aspect-[4/3] w-full" />
              <div className="flex items-end justify-between gap-4 px-2 pb-2 pt-5">
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#F2F3F0] transition-colors group-hover:text-[#CCFF00] sm:text-4xl">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#A2A4AE]">{project.subtitle}</p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 text-[#F2F3F0] transition-colors group-hover:border-[#CCFF00] group-hover:bg-[#CCFF00] group-hover:text-[#070709]">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
            </TransitionLink>
          ))}

          <div className="flex w-[78vw] shrink-0 flex-col justify-between border border-[#CCFF00]/40 bg-[#CCFF00] p-8 text-[#070709] sm:w-[48vw] lg:w-[28vw]">
            <div className="flex items-center justify-between text-sm font-medium">
              <span>Полный архив</span>
              <span className="font-mono tabular-nums">{PROJECTS.length}</span>
            </div>
            <div>
              <p className="font-display-ru text-3xl font-bold leading-[1.08] tracking-[-0.02em] sm:text-4xl">
                Все проекты в одном списке
              </p>
              <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-[#11150A]/80">
                Здесь только избранное. Полный список — шесть кейсов с фильтрами по направлениям, табличным видом и подробным разбором каждого.
              </p>
            </div>
            <TransitionLink
              href="/work"
              label="Открыть все работы"
              cursorText="ОТКРЫТЬ"
              className="group flex min-h-14 items-center justify-between border-t-2 border-[#070709] pt-5 text-sm font-semibold text-[#070709]"
            >
              <span>Открыть все работы</span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </TransitionLink>
          </div>
        </div>
      </div>

      <div className="box-shell mt-8 hidden lg:block">
        <div className="h-[2px] w-full bg-white/10">
          <div ref={progressRef} className="h-full w-full origin-left scale-x-0 bg-[#CCFF00]" />
        </div>
      </div>
    </section>
  );
}
