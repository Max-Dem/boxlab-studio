"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { SERVICES } from "@/data/projects";
import { useScene } from "@/context/SceneContext";
import { TransitionLink } from "@/components/ui/TransitionLink";

function ServicePreviewCanvas({ activeIndex, color }: { activeIndex: number; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(activeIndex);
  const colorRef = useRef(color);

  useEffect(() => {
    activeRef.current = activeIndex;
    colorRef.current = color;
  }, [activeIndex, color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const size = 360;
    canvas.width = size * 2;
    canvas.height = size * 2;
    ctx.scale(2, 2);

    const draw = (now: number) => {
      const t = now * 0.001;
      const mode = activeRef.current;
      const accent = colorRef.current;
      ctx.clearRect(0, 0, size, size);

      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      for (let i = 20; i < size; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(size / 2, size / 2 - 8);
      const radius = 102;

      if (mode === 0) {
        for (let ring = 0; ring < 7; ring += 1) {
          ctx.save();
          ctx.rotate((t * 0.22 + ring * 0.42) * (ring % 2 === 0 ? 1 : -1));
          ctx.beginPath();
          ctx.ellipse(0, 0, radius - ring * 10, (radius - ring * 10) * (0.28 + ring * 0.07), 0, 0, Math.PI * 2);
          ctx.strokeStyle = ring % 2 === 0 ? accent : "rgba(242,243,240,0.48)";
          ctx.lineWidth = ring === 0 ? 2 : 1.2;
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = accent;
        ctx.fillRect(-7, -7, 14, 14);
      } else if (mode === 1) {
        const latLines = 14;
        const lonLines = 20;
        for (let lat = 1; lat < latLines; lat += 1) {
          const phi = (lat / latLines) * Math.PI;
          ctx.beginPath();
          for (let lon = 0; lon <= lonLines; lon += 1) {
            const theta = (lon / lonLines) * Math.PI * 2;
            const wave = 1 + 0.2 * Math.sin(phi * 4 + t * 2.4) * Math.cos(theta * 3 - t * 1.6);
            const r = radius * wave;
            const x3 = r * Math.sin(phi) * Math.cos(theta + t * 0.45);
            const y3 = r * Math.cos(phi);
            const z3 = r * Math.sin(phi) * Math.sin(theta + t * 0.45);
            const perspective = 3.4 / (3.4 + z3 / radius);
            const px = x3 * perspective;
            const py = (y3 * Math.cos(t * 0.2) - z3 * Math.sin(t * 0.2)) * perspective;
            if (lon === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = lat % 3 === 0 ? accent : "rgba(230,236,245,0.4)";
          ctx.lineWidth = lat % 3 === 0 ? 1.6 : 0.9;
          ctx.stroke();
        }
      } else {
        for (let band = 0; band < 22; band += 1) {
          ctx.beginPath();
          const offset = (band - 11) * 11;
          for (let x = -140; x <= 140; x += 6) {
            const envelope = Math.exp(-(x * x) / 9000);
            const y = offset * 0.62 + Math.sin(x * 0.04 + t * (2.4 + band * 0.05) + band * 0.45) * 30 * envelope;
            if (x === -140) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = band % 4 === 0 ? accent : "rgba(242,243,240,0.28)";
          ctx.lineWidth = band % 4 === 0 ? 1.8 : 1;
          ctx.stroke();
        }
      }
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}

export default function ServicesSection() {
  const { setMode, setServiceIndex } = useScene();
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const previewBodyRef = useRef<HTMLDivElement>(null);

  const activateService = (index: number) => {
    setActive(index);
    setServiceIndex(index);
    setMode("services");
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setMode("services");
          } else if (entry.boundingClientRect.top > 0) {
            setMode("hero");
          }
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      setMode("hero");
    };
  }, [setMode]);

  useEffect(() => {
    if (!previewBodyRef.current) return;
    gsap.fromTo(
      previewBodyRef.current,
      { y: 22, opacity: 0.2 },
      { y: 0, opacity: 1, duration: 0.48, ease: "power3.out", overwrite: true },
    );
  }, [active]);

  const current = SERVICES[active];

  return (
    <section
      ref={sectionRef}
      className="relative z-10 border-t border-white/10 bg-[#070709]/78 py-24 backdrop-blur-sm sm:py-32"
    >
      <div className="box-shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div>
            <p className="text-sm font-medium text-[#CCFF00]">Услуги студии</p>
            <h2 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-5xl">
              Над чем мы работаем
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A2A4AE]">
            Наведите на направление — фоновая 3D-сцена справа и график в карточке меняют характер движения.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            {SERVICES.map((service, index) => {
              const isActive = active === index;
              return (
                <div
                  key={service.id}
                  onMouseEnter={() => activateService(index)}
                  onFocusCapture={() => activateService(index)}
                  onClick={() => activateService(index)}
                  className={`group border-t border-white/12 transition-colors duration-300 last:border-b ${
                    isActive ? "bg-white/[0.035]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    className="flex w-full flex-col gap-4 px-2 py-7 text-left sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-9"
                  >
                    <div className="flex items-start gap-4 sm:gap-7">
                      <span
                        className={`mt-2 font-mono text-xs tabular-nums transition-colors duration-300 ${
                          isActive ? "text-[#CCFF00]" : "text-[#6E717B]"
                        }`}
                      >
                        {service.number}
                      </span>
                      <div>
                        <h3 className="font-display-ru text-2xl font-bold tracking-[-0.02em] text-[#F2F3F0] transition-colors duration-300 group-hover:text-[#CCFF00] sm:text-4xl">
                          {service.russianTitle}
                        </h3>
                        <p className="mt-2 font-display text-xs font-medium tracking-wide text-[#9A9DA8]">{service.title}</p>
                      </div>
                    </div>
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center border transition-all duration-300 ${
                        isActive
                          ? "rotate-45 border-[#CCFF00] bg-[#CCFF00] text-[#070709]"
                          : "border-white/15 text-[#A2A4AE]"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-500 ease-out ${
                      isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-2 pb-8 sm:px-5 sm:pl-16">
                        <p className="max-w-xl text-base leading-relaxed text-[#C5C7D0]">{service.description}</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {service.tags.map((tag) => (
                            <span
                              key={tag}
                              className="border border-white/12 bg-[#101115]/80 px-3 py-1.5 text-xs font-medium text-[#D8DAE2]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="glass-panel overflow-hidden p-4 sm:p-5">
              <div className="flex items-center justify-between text-sm font-medium">
                <span className="text-[#D8DAE2]">{current.russianTitle}</span>
                <span className="font-mono text-xs tabular-nums text-[#8E919B]">{current.number} / 03</span>
              </div>

              <div ref={previewBodyRef} className="mt-4">
                <div className="relative aspect-square w-full overflow-hidden border border-white/10 bg-[#090A0D]">
                  <ServicePreviewCanvas activeIndex={active} color={current.accent} />
                  <div className="absolute bottom-4 left-4 right-4 bg-[#070709]/75 p-3 backdrop-blur-md">
                    <div className="font-display-ru text-3xl font-bold text-[#F2F3F0]">{current.metric}</div>
                    <div className="mt-1 text-xs text-[#C9CBD4]">{current.metricLabel}</div>
                  </div>
                </div>
              </div>

              <TransitionLink
                href="/studio"
                label="Лаборатория шейдеров"
                className="group mt-4 flex min-h-12 items-center justify-between bg-[#CCFF00] px-4 text-sm font-semibold text-[#070709] transition-colors hover:bg-white"
              >
                <span>Открыть лабораторию шейдеров</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </TransitionLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
