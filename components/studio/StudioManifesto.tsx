"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const MANIFESTO_TEXT =
  "Мы не рисуем макеты ради красивой картинки. Собираем сайты и айдентику, где 3D работает прямо в браузере, каждый переход помогает понять продукт, а графика не мешает читать текст.";

const PRINCIPLES = [
  {
    number: "01",
    title: "Считаем геометрию, а не скачиваем модели",
    text: "Формы рождаются математическим шумом прямо на видеокарте. Не нужно грузить тяжёлые файлы моделей, а сцену можно гнуть и перекрашивать без ограничений.",
  },
  {
    number: "02",
    title: "Движение объясняет, а не отвлекает",
    text: "Если элемент движется, у него есть причина: реакция на курсор, скролл или смену состояния. Анимацию, которая мешает чтению, убираем ещё на этапе прототипа.",
  },
  {
    number: "03",
    title: "Проверяем на телефонах, а не только на MacBook",
    text: "Типографику сразу тестируем на кириллице и латинице, а графику — на средних телефонах. Если слабое устройство не тянет WebGL, оно покажет аккуратную статичную версию.",
  },
];

export default function StudioManifesto() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const words = MANIFESTO_TEXT.split(" ");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".manifesto-word",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto-body",
            start: "top 78%",
            end: "bottom 48%",
            scrub: 0.5,
          },
        },
      );

      gsap.fromTo(
        ".studio-stat-value",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".studio-stats", start: "top 85%", once: true },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef}>
      <section className="box-shell pt-32 sm:pt-40">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 text-sm text-[#A2A4AE]">
          <span className="font-medium text-[#ECEEEA]">О студии</span>
          <span>Основана в 2021 году в Минске</span>
        </div>

        <div className="mt-10 grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <h1 className="font-display-ru text-[clamp(3.2rem,9vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-[#F2F3F0] lg:col-span-8">
            Студия<span className="text-[#CCFF00]">.</span>
          </h1>
          <div className="glass-panel p-6 lg:col-span-4">
            <p className="text-xs font-medium text-[#CCFF00]">Кто делает работу</p>
            <p className="mt-3 text-sm leading-relaxed text-[#D4D6DE]">
              11 человек в штате: арт-директор, дизайнеры, программисты графики и аниматоры. Над проектом работает одна команда от первого эскиза до релиза — ничего не отдаём на аутсорс.
            </p>
          </div>
        </div>
      </section>

      <section className="manifesto-body box-shell py-24 sm:py-36">
        <p className="max-w-6xl font-display-ru text-[clamp(1.7rem,4vw,3.9rem)] font-semibold leading-[1.16] tracking-[-0.02em] text-[#F2F3F0]">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className="manifesto-word inline-block will-change-opacity">
              {word}
              {"\u00A0"}
            </span>
          ))}
        </p>

        <div className="studio-stats mt-20 grid grid-cols-2 gap-px border border-white/10 bg-white/10 lg:grid-cols-4">
          {[
            ["47", "проектов запущено с 2021 года"],
            ["12", "наград и шорт-листов международных премий"],
            ["84%", "клиентов возвращаются со вторым проектом"],
            ["60 FPS", "частота кадров, к которой стремимся на десктопе"],
          ].map(([value, label]) => (
            <div key={label} className="bg-[#0B0C10] p-6 sm:p-8">
              <div className="studio-stat-value font-display text-3xl font-bold text-[#F2F3F0] sm:text-5xl">{value}</div>
              <p className="mt-4 text-xs leading-relaxed text-[#A2A4AE] sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="box-shell pb-24 sm:pb-32">
        <h2 className="mb-6 font-display-ru text-2xl font-bold tracking-[-0.015em] text-[#F2F3F0] sm:text-3xl">Три правила в работе</h2>
        <div className="border-t border-white/10">
          {PRINCIPLES.map((item) => (
            <div key={item.number} className="grid grid-cols-1 gap-4 border-b border-white/10 py-9 md:grid-cols-12 md:items-start md:gap-8">
              <span className="font-mono text-xs tabular-nums text-[#CCFF00] md:col-span-1">{item.number}</span>
              <h3 className="font-display-ru text-xl font-bold tracking-[-0.01em] text-[#F2F3F0] sm:text-2xl md:col-span-4">{item.title}</h3>
              <p className="max-w-xl text-base leading-relaxed text-[#B8BBC4] md:col-span-7">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
