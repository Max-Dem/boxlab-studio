"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { RotateCcw, Shuffle, Move3D } from "lucide-react";
import { useScene, type LabParams, type MaterialPreset } from "@/context/SceneContext";

const SWATCHES = ["#CCFF00", "#55D6FF", "#FF4D8D", "#B89CFF", "#FF8A3D", "#F2F3F0"];

const SCENE_PRESETS: { name: string; values: Partial<LabParams> }[] = [
  {
    name: "Жидкий хром",
    values: { preset: "chrome", color: "#F2F3F0", speed: 0.45, distortion: 0.34, frequency: 1.1, metalness: 1, roughness: 0.1, transmission: 0 },
  },
  {
    name: "Морское стекло",
    values: { preset: "glass", color: "#6EE7FF", speed: 0.6, distortion: 0.36, frequency: 1.05, metalness: 0, roughness: 0.03, transmission: 0.95 },
  },
  {
    name: "Коралловый импульс",
    values: { preset: "chrome", color: "#FF4D8D", speed: 1.45, distortion: 1.15, frequency: 2.2, metalness: 0.92, roughness: 0.16, transmission: 0 },
  },
];

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <label className="block py-2">
      <span className="mb-2 flex items-center justify-between text-sm font-medium text-[#D4D6DE]">
        <span>{label}</span>
        <span className="text-[#CCFF00] tabular-nums">
          {value.toFixed(2)}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--fill": `${percent}%` } as CSSProperties}
        className="h-7 w-full"
      />
    </label>
  );
}

export default function Playground() {
  const { mode, setMode, lab, updateLab, resetLab, randomizeLab, labRef, dragRef } = useScene();
  const sectionRef = useRef<HTMLElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let activeInside = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activeInside = true;
            setMode("lab");
          } else if (activeInside) {
            activeInside = false;
            setMode("studio");
          }
        });
      },
      { threshold: 0.28 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      if (mode !== "lab") setMode("studio");
    };
  }, [setMode]);

  const applyMaterialPreset = (preset: MaterialPreset) => {
    if (preset === "chrome") {
      updateLab({ preset, metalness: 1, roughness: 0.1, transmission: 0 });
    } else if (preset === "glass") {
      updateLab({ preset, metalness: 0, roughness: 0.03, transmission: 0.95 });
    } else {
      updateLab({ preset, metalness: 0.58, roughness: 0.28, transmission: 0 });
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("input, button")) return;
    pointerStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      originX: dragRef.current.x,
      originY: dragRef.current.y,
    };
    setIsDragging(true);
    if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start) return;
    const dx = (event.clientX - start.x) * 0.008;
    const dy = (event.clientY - start.y) * 0.008;
    dragRef.current.x = start.originX + dx;
    if (event.pointerType === "mouse") {
      dragRef.current.y = start.originY + dy;
    }
  };

  const onPointerUp = () => {
    pointerStartRef.current = null;
    setIsDragging(false);
  };

  const isLabActive = mode === "lab";

  return (
    <section ref={sectionRef} className="relative border-y border-white/10 py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_0%,rgba(7,7,9,0.88)_78%)]" />

      <div className="box-shell relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
          <div>
            <p className="text-sm font-medium text-[#CCFF00]">Интерактивная лаборатория</p>
            <h2 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-5xl">
              Настройте форму и материал
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#B8BBC4]">
            Ползунки меняют 3D-объект на фоне страницы в реальном времени. Так мы проверяем характер движения и материал до начала проекта.
          </p>
        </div>

        <div className="glass-panel overflow-hidden border-white/15">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B0C10]/90 px-5 py-3 text-xs text-[#A2A4AE]">
            <div className="flex items-center gap-2.5">
              <span className={`h-2 w-2 rounded-full ${isLabActive ? "bg-[#CCFF00]" : "bg-[#6E717B]"}`} />
              <span className="text-[#D8DAE2]">{isLabActive ? "Панель подключена к фоновому объекту" : "Прокрутите блок в центр экрана, чтобы подключить панель"}</span>
            </div>
            <span>Потяните сцену мышью или пальцем, чтобы повернуть объект</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <aside className="order-2 border-t border-white/10 bg-[#0B0C10]/94 p-5 sm:p-7 lg:order-1 lg:col-span-4 lg:border-r lg:border-t-0">
              <div className="text-sm font-semibold text-[#F2F3F0]">Параметры поверхности</div>

              <div className="mt-4 space-y-1">
                <SliderField label="Скорость движения" value={lab.speed} min={0} max={2.5} step={0.01} onChange={(speed) => updateLab({ speed })} />
                <SliderField label="Сила искажения" value={lab.distortion} min={0} max={1.8} step={0.01} onChange={(distortion) => updateLab({ distortion })} />
                <SliderField label="Масштаб волн" value={lab.frequency} min={0.5} max={4} step={0.05} onChange={(frequency) => updateLab({ frequency })} />
              </div>

              <fieldset className="mt-5 border-t border-white/10 pt-5">
                <legend className="text-sm font-medium text-[#D4D6DE]">Материал</legend>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {(
                    [
                      ["chrome", "Хром"],
                      ["glass", "Стекло"],
                      ["obsidian", "Обсидиан"],
                    ] as [MaterialPreset, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={lab.preset === key}
                      onClick={() => applyMaterialPreset(key)}
                      className={`min-h-11 border text-xs font-medium transition-colors ${
                        lab.preset === key
                          ? "border-[#CCFF00] bg-[#CCFF00] font-semibold text-[#070709]"
                          : "border-white/15 text-[#C8CAD2] hover:border-white/40"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-5">
                <legend className="text-sm font-medium text-[#D4D6DE]">Оттенок отражений</legend>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => updateLab({ color: swatch })}
                      aria-label={`Выбрать цвет ${swatch}`}
                      aria-pressed={lab.color.toUpperCase() === swatch}
                      className={`h-10 w-10 border-2 transition-transform hover:scale-110 ${
                        lab.color.toUpperCase() === swatch ? "border-white scale-110" : "border-transparent"
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                  <label className="flex h-10 cursor-pointer items-center gap-2 border border-white/15 px-2 text-xs text-[#A2A4AE]" title="Выбрать свой оттенок">
                    <input
                      type="color"
                      value={lab.color}
                      onChange={(event) => updateLab({ color: event.target.value.toUpperCase() })}
                      className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                      aria-label="Произвольный цвет отражений"
                    />
                    Свой цвет
                  </label>
                </div>
              </fieldset>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={randomizeLab}
                  className="flex min-h-11 items-center justify-center gap-2 border border-white/15 text-xs font-medium text-[#F2F3F0] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Случайно
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="flex min-h-11 items-center justify-center gap-2 border border-white/15 text-xs font-medium text-[#F2F3F0] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Сбросить
                </button>
              </div>
            </aside>

            <div className="order-1 lg:order-2 lg:col-span-8">
              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                data-cursor-text="КРУТИТЬ"
                className={`relative h-[56vh] min-h-[380px] w-full touch-pan-y select-none lg:h-[660px] ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                <div className="pointer-events-none absolute left-5 top-5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-2 bg-[#070709]/80 px-3 py-2 font-medium text-[#D8DAE2] backdrop-blur">
                    <Move3D className="h-3.5 w-3.5 text-[#CCFF00]" />
                    Потяните, чтобы повернуть
                  </span>
                </div>

                <div className="pointer-events-none absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-center gap-2 bg-[#070709]/80 px-4 py-3 backdrop-blur sm:justify-end">
                  <span className="pointer-events-auto flex flex-wrap justify-center gap-2">
                    {SCENE_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() => updateLab(preset.values)}
                        className="min-h-10 border border-white/15 bg-[#070709]/70 px-3.5 text-xs font-medium text-[#E4E6EC] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
