"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { Flip, gsap, ScrollTrigger } from "@/lib/gsap";
import { FILTERS_WITH_COUNT, PROJECTS, type FilterCategory } from "@/data/projects";
import ShaderArtwork from "@/components/ui/ShaderArtwork";
import ProjectArtwork from "@/components/ui/ProjectArtwork";
import { TransitionLink } from "@/components/ui/TransitionLink";
import Marquee from "@/components/ui/Marquee";

export default function WorkArchive() {
  const [filter, setFilter] = useState<FilterCategory>("Все");
  const [view, setView] = useState<"grid" | "index">("grid");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const gridWrapRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const changeReasonRef = useRef<"filter" | "view">("filter");
  const previewRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const quickYRef = useRef<ReturnType<typeof gsap.quickTo> | null>(null);

  const filteredProjects =
    filter === "Все"
      ? PROJECTS
      : PROJECTS.filter((project) => project.categories.includes(filter));

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    flipStateRef.current = null;
    const wrapper = gridWrapRef.current;
    if (!wrapper) return;

    const ctx = gsap.context(() => {
      if (state && changeReasonRef.current === "filter") {
        Flip.from(state, {
          targets: "[data-flip-id]",
          duration: 0.68,
          ease: "power3.inOut",
          absolute: true,
          scale: false,
          nested: true,
          stagger: 0.035,
          onEnter: (elements) =>
            gsap.fromTo(
              elements,
              { opacity: 0, y: 36, scale: 0.97 },
              { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" },
            ),
          onLeave: (elements) =>
            gsap.to(elements, { opacity: 0, scale: 0.94, duration: 0.25, ease: "power2.in" }),
          onComplete: () => ScrollTrigger.refresh(),
        });
      } else {
        gsap.fromTo(
          wrapper.children,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.48, stagger: 0.04, ease: "power3.out", onComplete: () => ScrollTrigger.refresh() },
        );
      }
    }, wrapper);

    return () => ctx.revert();
  }, [filter, view]);

  const captureFlip = () => {
    flipStateRef.current = Flip.getState("[data-flip-id]");
  };

  const handleFilter = (next: FilterCategory) => {
    if (next === filter) return;
    captureFlip();
    changeReasonRef.current = "filter";
    setHoveredSlug(null);
    setFilter(next);
  };

  const handleView = (next: "grid" | "index") => {
    if (next === view) return;
    changeReasonRef.current = "view";
    setHoveredSlug(null);
    setView(next);
  };

  const handleIndexMove = (event: MouseEvent<HTMLDivElement>) => {
    if (event.clientX === 0 && event.clientY === 0) return;
    if (!quickXRef.current || !quickYRef.current) {
      if (!previewRef.current) return;
      quickXRef.current = gsap.quickTo(previewRef.current, "x", { duration: 0.38, ease: "power3.out" });
      quickYRef.current = gsap.quickTo(previewRef.current, "y", { duration: 0.38, ease: "power3.out" });
    }
    quickXRef.current(event.clientX + 28);
    quickYRef.current(event.clientY - 130);
  };

  const handleRowEnter = (slug: string) => {
    setHoveredSlug(slug);
    if (previewRef.current) {
      gsap.to(previewRef.current, { autoAlpha: 1, scale: 1, duration: 0.28, ease: "power3.out" });
    }
  };

  const handleIndexLeave = () => {
    setHoveredSlug(null);
    if (previewRef.current) {
      gsap.to(previewRef.current, { autoAlpha: 0, scale: 0.92, duration: 0.22, ease: "power2.out" });
    }
  };

  const hoveredProject = PROJECTS.find((project) => project.slug === hoveredSlug);

  return (
    <div className="relative pb-24 pt-32 sm:pt-40">
      <section className="box-shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 text-sm text-[#A2A4AE]">
          <span className="font-medium text-[#ECEEEA]">Архив проектов</span>
          <span>2025—2026 · {PROJECTS.length} кейсов</span>
        </div>

        <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <h1 className="font-display-ru text-[clamp(3.2rem,9vw,8.5rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em] text-[#F2F3F0] lg:col-span-8">
            Работы<span className="text-[#CCFF00]">.</span>
          </h1>
          <p className="max-w-md border border-white/10 bg-[#0A0B0E]/80 p-5 text-base leading-relaxed text-[#D5D7DF] backdrop-blur-md lg:col-span-4">
            Шесть проектов с задачами, принятыми решениями и цифрами после запуска. Отфильтруйте по направлению или переключитесь в список.
          </p>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-6 border-y border-white/10 bg-[#0C0D11]/75 py-4 backdrop-blur-md md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Фильтр проектов">
            {FILTERS_WITH_COUNT.map((item) => {
              const active = filter === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilter(item.label)}
                  className={`flex min-h-11 items-center gap-2.5 px-4 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-[#CCFF00] font-semibold text-[#070709]"
                      : "border border-white/10 text-[#C7C9D1] hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className={`font-mono text-xs tabular-nums ${active ? "text-[#070709]/70" : "text-[#8E919B]"}`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="text-xs text-[#A2A4AE]">
              Показано: <span className="font-mono tabular-nums text-[#E2E4EB]">{filteredProjects.length}</span>
            </p>
            <div className="flex border border-white/10" role="group" aria-label="Вид списка работ">
              <button
                type="button"
                aria-pressed={view === "grid"}
                onClick={() => handleView("grid")}
                className={`flex min-h-11 items-center gap-2 px-4 text-xs font-medium transition-colors ${
                  view === "grid" ? "bg-white/12 text-[#CCFF00]" : "text-[#C9CBD4] hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Сетка
              </button>
              <button
                type="button"
                aria-pressed={view === "index"}
                onClick={() => handleView("index")}
                className={`flex min-h-11 items-center gap-2 border-l border-white/10 px-4 text-xs font-medium transition-colors ${
                  view === "index" ? "bg-white/12 text-[#CCFF00]" : "text-[#C9CBD4] hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Список
              </button>
            </div>
          </div>
        </div>

        <div ref={gridWrapRef} className="mt-12">
          {view === "grid" ? (
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-20">
              {filteredProjects.map((project, index) => (
                <TransitionLink
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  label={project.title}
                  cursorText="ОТКРЫТЬ"
                  data-flip-id={project.slug}
                  className={`work-flip-item group flex flex-col border-t border-white/12 pt-4 ${
                    index % 2 === 1 ? "md:mt-24" : ""
                  }`}
                >
                    <div className="flex items-center justify-between pb-4 text-xs text-[#A2A4AE]">
                      <span className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-[#CCFF00]">{project.index}</span>
                        <span>{project.categories.join(", ")}</span>
                      </span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                    </div>
                    <ShaderArtwork
                      project={project}
                      className="aspect-[4/3] w-full border border-white/10 transition-colors duration-500 group-hover:border-[#CCFF00]/50"
                    />
                    <div className="mt-6 flex items-start justify-between gap-6">
                      <div>
                        <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F3F0] transition-colors group-hover:text-[#CCFF00] sm:text-5xl">
                          {project.title}
                        </h2>
                        <p className="mt-2 text-base text-[#A2A4AE]">{project.subtitle}</p>
                      </div>
                      <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center border border-white/15 text-[#F2F3F0] transition-all duration-300 group-hover:border-[#CCFF00] group-hover:bg-[#CCFF00] group-hover:text-[#070709]">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#8F929D] line-clamp-2">{project.summary}</p>
                </TransitionLink>
              ))}
            </div>
          ) : (
            <div className="border border-white/12 bg-[#070709]/80 px-3 backdrop-blur-md md:px-4" onMouseMove={handleIndexMove} onMouseLeave={handleIndexLeave}>
              <div className="hidden grid-cols-12 gap-4 border-b border-white/10 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#777A84] md:grid">
                <span className="col-span-1">№</span>
                <span className="col-span-4">Проект</span>
                <span className="col-span-4">Дисциплины</span>
                <span className="col-span-2">Клиент</span>
                <span className="col-span-1 text-right">Год</span>
              </div>
              {filteredProjects.map((project) => (
                <TransitionLink
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  label={project.title}
                  data-flip-id={project.slug}
                  onMouseEnter={() => handleRowEnter(project.slug)}
                  className="work-flip-item group grid grid-cols-12 items-center gap-x-3 gap-y-2 border-b border-white/12 px-1 py-6 transition-colors duration-200 hover:bg-[#CCFF00] hover:text-[#070709] md:min-h-24 md:px-3"
                >
                  <span className="col-span-2 font-mono text-xs text-[#CCFF00] group-hover:text-[#070709] md:col-span-1">
                    {project.index}
                  </span>
                  <span className="col-span-10 font-display text-xl font-bold text-[#F2F3F0] group-hover:text-[#070709] sm:text-2xl md:col-span-4">
                    {project.title}
                  </span>
                  <span className="col-span-10 col-start-3 text-xs text-[#A2A4AE] group-hover:text-[#070709]/80 md:col-span-4 md:col-start-auto">
                    {project.categories.join(" / ")}
                  </span>
                  <span className="col-span-8 col-start-3 text-xs text-[#8E919B] group-hover:text-[#070709]/80 md:col-span-2 md:col-start-auto">
                    {project.client}
                  </span>
                  <span className="col-span-2 col-start-11 flex items-center justify-end gap-2 font-mono text-xs text-[#F2F3F0] group-hover:text-[#070709]">
                    {project.year}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </TransitionLink>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mt-24">
        <Marquee items={["Процедурная графика", "Без готовых шаблонов", "Рендер в браузере", "Код и дизайн в одной команде"]} />
      </div>

      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[90] hidden w-[320px] overflow-hidden border border-[#CCFF00]/40 bg-[#0B0C0F] opacity-0 shadow-2xl lg:block ${
          view === "index" ? "" : "hidden"
        }`}
      >
        {hoveredProject && <ProjectArtwork project={hoveredProject} className="h-auto w-full" />}
      </div>
    </div>
  );
}
