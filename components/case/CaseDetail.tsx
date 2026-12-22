"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, ArrowUpRight, ChevronsLeftRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/data/projects";
import { useScene } from "@/context/SceneContext";
import ProjectArtwork from "@/components/ui/ProjectArtwork";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Magnetic } from "@/components/ui/Magnetic";

export default function CaseDetail({ project, nextProject }: { project: Project; nextProject: Project }) {
  const { setAccent, setMode } = useScene();
  const pageRef = useRef<HTMLDivElement>(null);
  const coverWrapRef = useRef<HTMLDivElement>(null);
  const coverInnerRef = useRef<HTMLDivElement>(null);

  const compareRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(58);
  const draggingRef = useRef(false);

  useEffect(() => {
    setAccent(project.accent);
    setMode("case");
    return () => setAccent("#CCFF00");
  }, [project.accent, setAccent, setMode]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-case-hero-line]",
        { yPercent: 110 },
        { yPercent: 0, duration: 1, stagger: 0.08, ease: "boxEase", delay: 0.1 },
      );

      if (coverInnerRef.current) {
        gsap.fromTo(
          coverInnerRef.current,
          { yPercent: -8, scale: 1.14 },
          {
            yPercent: 10,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: coverWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-gallery-item]").forEach((item) => {
        gsap.fromTo(
          item,
          { clipPath: "inset(14% 0% 14% 0%)", opacity: 0.2, y: 48 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            y: 0,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 86%", once: true },
          },
        );
      });

      gsap.fromTo(
        "[data-metric-card]",
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-metrics-grid]", start: "top 82%", once: true },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [project.slug]);

  const updatePositionFromClientX = (clientX: number) => {
    const rect = compareRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(next * 10) / 10)));
  };

  const onComparePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("input")) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updatePositionFromClientX(event.clientX);
  };

  const onComparePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updatePositionFromClientX(event.clientX);
  };

  const onComparePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <article ref={pageRef} key={project.slug} className="pb-0 pt-28 sm:pt-36">
      <section className="box-shell">
        <TransitionLink
          href="/work"
          label="Все работы"
          className="group inline-flex min-h-11 items-center gap-3 text-sm font-medium text-[#B7BAC3] transition-colors hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Назад ко всем работам
        </TransitionLink>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-[#A2A4AE]">
          <div className="flex flex-wrap gap-2">
            {project.categories.map((category) => (
              <span key={category} className="border border-white/15 bg-[#0E0F14]/80 px-3 py-1.5 text-xs font-medium text-[#E2E4EB]">
                {category}
              </span>
            ))}
          </div>
          <span className="font-mono text-xs tabular-nums text-[#C9CBD4]">Проект {project.index} · {project.year}</span>
        </div>

        <h1 className="mt-6 overflow-hidden font-display text-[clamp(3.2rem,11vw,10.5rem)] font-bold leading-[0.92] tracking-[-0.04em]">
          <span data-case-hero-line className="block text-[#F2F3F0]">
            {project.title}
          </span>
        </h1>
        <div className="mt-4 overflow-hidden">
          <p data-case-hero-line className="font-display-ru text-xl font-semibold tracking-[-0.01em] sm:text-3xl" style={{ color: project.accent }}>
            {project.subtitle}
          </p>
        </div>

        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-[#D0D2DA] sm:text-xl">{project.summary}</p>
      </section>

      <section ref={coverWrapRef} className="mt-12 overflow-hidden border-y border-white/10">
        <div ref={coverInnerRef} className="will-change-transform">
          <ProjectArtwork project={project} className="aspect-[4/3] w-full sm:aspect-[16/10]" />
        </div>
      </section>

      <section className="box-shell mt-0 border-b border-white/10 bg-[#090A0D]/80">
        <dl className="grid grid-cols-2 gap-px bg-white/10 lg:grid-cols-4">
          {[
            ["Клиент", project.client],
            ["Что делали", project.role],
            ["Срок работ", project.duration],
            ["География", project.location],
          ].map(([label, value]) => (
            <div key={label} className="bg-[#090A0D] p-5 sm:p-7">
              <dt className="text-xs font-medium text-[#A2A4AE]">{label}</dt>
              <dd className="mt-3 text-sm font-semibold leading-snug text-[#F2F3F0] sm:text-base">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="box-shell py-24 sm:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[#CCFF00]">Задача и решение</p>
          </div>
          <div className="space-y-12 lg:col-span-8">
            <div>
              <h2 className="font-display-ru text-2xl font-bold tracking-[-0.015em] text-[#F2F3F0] sm:text-4xl">С чем пришёл клиент</h2>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#BFC2CC] sm:text-xl">{project.challenge}</p>
            </div>
            <div className="border-l-2 pl-6 sm:pl-10" style={{ borderColor: project.accent }}>
              <h2 className="font-display-ru text-2xl font-bold tracking-[-0.015em] text-[#F2F3F0] sm:text-4xl">Что сделали мы</h2>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#D8DAE2] sm:text-xl">{project.approach}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {project.deliverables.map((item) => (
                <span key={item} className="border border-white/15 bg-[#0E0F13] px-3 py-2 text-xs font-medium text-[#D4D6DE]">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0B0C10]/88 py-16 sm:py-20">
        <div className="box-shell">
          <div className="flex items-center justify-between text-sm text-[#A2A4AE]">
            <h2 className="font-display-ru text-xl font-bold text-[#F2F3F0] sm:text-2xl">Результат после запуска</h2>
            <span className="text-xs text-[#A2A4AE]">Данные аналитики проекта</span>
          </div>
          <div data-metrics-grid className="mt-8 grid grid-cols-1 gap-px border border-white/10 bg-white/10 md:grid-cols-3">
            {project.metrics.map((metric) => (
              <div key={metric.label} data-metric-card className="bg-[#0A0B0F] p-7 sm:p-10">
                <div className="font-display-ru text-4xl font-bold tracking-[-0.02em] sm:text-5xl" style={{ color: project.accent }}>
                  {metric.value}
                </div>
                <div className="mt-5 text-lg font-semibold text-[#F2F3F0]">{metric.label}</div>
                <p className="mt-3 text-sm leading-relaxed text-[#92959F]">{metric.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="box-shell py-24 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-[#CCFF00]">До и после</p>
            <h2 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-5xl">
              Сравните с исходным вариантом
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A2A4AE]">
            Перетащите разделитель мышью или пальцем либо используйте ползунок с клавиатуры. Слева — новая система, справа — исходная точка.
          </p>
        </div>

        <div
          ref={compareRef}
          onPointerDown={onComparePointerDown}
          onPointerMove={onComparePointerMove}
          onPointerUp={onComparePointerUp}
          onPointerCancel={onComparePointerUp}
          className="relative mt-10 aspect-[4/3] w-full touch-pan-y select-none overflow-hidden border border-white/15"
          data-cursor-text="ТЯНУТЬ"
        >
          <div className="absolute inset-0">
            <ProjectArtwork project={project} mode="before" className="h-full w-full" />
          </div>

          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
            <ProjectArtwork project={project} mode="after" className="h-full w-full" />
          </div>

          <div className="pointer-events-none absolute left-4 top-4 border border-[#CCFF00]/50 bg-[#070709]/85 px-3 py-1.5 text-xs font-semibold text-[#CCFF00]">
            После — версия BoxLab
          </div>
          <div className="pointer-events-none absolute right-4 top-4 border border-white/20 bg-[#070709]/85 px-3 py-1.5 text-xs font-medium text-[#D5D7DF]">
            До — исходный сайт
          </div>

          <div className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#CCFF00] shadow-[0_0_20px_rgba(204,255,0,0.65)]" style={{ left: `${position}%` }}>
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#CCFF00] text-[#070709]">
              <ChevronsLeftRight className="h-5 w-5" />
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            aria-label="Граница сравнения до и после"
            style={{ "--fill": `${position}%` } as React.CSSProperties}
            className="absolute bottom-5 left-1/2 z-20 w-3/5 -translate-x-1/2 py-4 sm:w-1/2"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-px border border-white/10 bg-white/10 md:grid-cols-2">
          <div className="bg-[#0B0C10] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#A2A4AE]">
              <span>До редизайна</span>
              <span>{project.conversionLabel}: <span className="font-mono tabular-nums text-[#ECEEEA]">{project.before.conversion}</span></span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#F2F3F0]">{project.before.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#A2A4AE]">{project.before.note}</p>
          </div>
          <div className="bg-[#0B0C10] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium" style={{ color: project.accent }}>
              <span>После редизайна</span>
              <span>{project.conversionLabel}: <span className="font-mono tabular-nums">{project.after.conversion}</span></span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#F2F3F0]">{project.after.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#A2A4AE]">{project.after.note}</p>
          </div>
        </div>
      </section>

      <section className="box-shell pb-24 sm:pb-32">
        <div className="flex items-center justify-between border-b border-white/10 pb-5 text-sm text-[#A2A4AE]">
          <h2 className="font-display-ru text-xl font-bold text-[#F2F3F0] sm:text-2xl">Детали проекта</h2>
          <span className="text-xs">{project.gallery.length} кадра</span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-x-8 md:gap-y-20">
          {project.gallery.map((item, index) => (
            <figure
              key={item.title}
              data-gallery-item
              className={
                index === 0
                  ? "md:col-span-8"
                  : index === 1
                    ? "md:col-span-4 md:mt-32"
                    : "md:col-span-10 md:col-start-2"
              }
            >
              <div className="overflow-hidden border border-white/10 bg-[#0C0D11]">
                <ProjectArtwork
                  project={project}
                  variant={index + 1}
                  className={`w-full transition-transform duration-1000 hover:scale-[1.03] ${index === 1 ? "aspect-[3/4]" : "aspect-[4/3]"}`}
                />
              </div>
              <figcaption className="mt-4 border border-white/10 bg-[#070709]/85 p-4 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#CCFF00]">{item.tag}</span>
                  <span className="font-semibold text-[#F2F3F0]">{item.title}</span>
                </div>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A2A4AE]">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <blockquote className="mt-24 max-w-5xl border-l-2 pl-6 sm:pl-12" style={{ borderColor: project.accent }}>
          <p className="font-display-ru text-2xl font-bold leading-snug text-[#F2F3F0] sm:text-4xl">«{project.quote.text}»</p>
          <footer className="mt-6 text-sm text-[#A2A4AE]">
            <span className="font-semibold text-[#ECEEEA]">{project.quote.author}</span> — {project.quote.role}
          </footer>
        </blockquote>
      </section>

      <section className="border-t border-white/15 bg-[#0B0C10]/92 backdrop-blur-md">
        <TransitionLink
          href={`/work/${nextProject.slug}`}
          label={`Следующий проект: ${nextProject.title}`}
          cursorText="Дальше"
          className="group block"
        >
          <div className="box-shell grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-12 lg:py-24">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4 text-sm font-medium text-[#CCFF00]">
                <span>Следующий проект</span>
                <span className="font-mono text-xs tabular-nums text-[#A2A4AE]">{nextProject.index} из 06</span>
              </div>
              <div className="mt-6 font-display text-[clamp(3rem,9vw,8rem)] font-bold leading-none tracking-[-0.03em] text-[#F2F3F0] transition-colors duration-300 group-hover:text-[#CCFF00]">
                {nextProject.title}
              </div>
              <p className="mt-4 text-lg text-[#B8BBC4]">{nextProject.subtitle}</p>
              <Magnetic className="mt-8">
                <span className="inline-flex min-h-12 items-center gap-3 border border-[#CCFF00]/60 px-5 text-sm font-medium text-[#CCFF00]">
                  Открыть кейс
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </span>
              </Magnetic>
            </div>
            <div className="overflow-hidden border border-white/10 lg:col-span-5">
              <ProjectArtwork project={nextProject} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-105" />
            </div>
          </div>
        </TransitionLink>
      </section>
    </article>
  );
}
