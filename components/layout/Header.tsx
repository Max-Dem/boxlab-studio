"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Magnetic } from "@/components/ui/Magnetic";
import { getLenis } from "@/lib/lenis";
import { normalizePath } from "@/lib/path";

const NAV_ITEMS = [
  { href: "/work", label: "Работы", exact: false },
  { href: "/studio", label: "Студия", exact: true },
];

export default function Header() {
  const pathname = usePathname();
  const route = normalizePath(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWasOpenRef = useRef(false);
  const [time, setTime] = useState("00:00:00");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const formatter = new Intl.DateTimeFormat("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Europe/Minsk",
      });
      setTime(formatter.format(new Date()));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);

    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearInterval(interval);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (menuOpen) getLenis()?.stop();
    else if (menuWasOpenRef.current && document.documentElement.style.overflow !== "hidden") getLenis()?.start();
    menuWasOpenRef.current = menuOpen;
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[150] transition-all duration-500 ${
          scrolled ? "border-b border-white/10 bg-[#070709]/78 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="box-shell flex h-20 items-center justify-between gap-6">
          <TransitionLink
            href="/"
            label="BoxLab"
            className="group flex items-center gap-3 py-2"
            ariaLabel="BoxLab — на главную"
          >
            <span className="relative flex h-7 w-7 items-center justify-center border border-[#CCFF00] transition-colors duration-300 group-hover:bg-[#CCFF00]">
              <span className="h-2 w-2 bg-[#CCFF00] transition-colors duration-300 group-hover:bg-[#070709]" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#F2F3F0]">
              Box<span className="text-[#CCFF00]">Lab</span>
            </span>
          </TransitionLink>

          <nav aria-label="Основная навигация" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = item.exact ? route === item.href : route.startsWith(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  className={`group relative flex min-h-11 items-center text-sm font-medium transition-colors ${
                    active ? "text-[#CCFF00]" : "text-[#D8DAE2] hover:text-[#CCFF00]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute bottom-1.5 left-0 h-[1.5px] bg-[#CCFF00] transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </TransitionLink>
              );
            })}
          </nav>

          <div className="hidden items-center gap-6 lg:flex">
            <div className="text-xs leading-tight text-[#A2A4AE]">
              <div>Минск</div>
              <div className="mt-0.5 font-mono text-[11px] text-[#F2F3F0] tabular-nums">{time}</div>
            </div>
            <Magnetic>
              <TransitionLink
                href="/studio#brief"
                label="Обсудим задачу"
                className="group inline-flex min-h-11 items-center gap-2.5 bg-[#CCFF00] px-5 text-sm font-semibold text-[#070709] transition-colors hover:bg-white"
              >
                <span>Обсудить проект</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </TransitionLink>
            </Magnetic>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#101115]/80 text-[#F2F3F0] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[140] flex flex-col justify-between bg-[#070709]/97 px-6 pb-10 pt-28 backdrop-blur-2xl transition-all duration-500 md:hidden ${
          menuOpen ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <nav aria-label="Мобильная навигация" className="flex flex-col border-t border-white/10">
          {NAV_ITEMS.map((item) => (
            <TransitionLink
              key={item.href}
              href={item.href}
              label={item.label}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-20 items-center justify-between border-b border-white/10 font-display-ru text-3xl font-bold text-[#F2F3F0]"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-6 w-6 text-[#CCFF00]" />
            </TransitionLink>
          ))}
          <TransitionLink
            href="/studio#brief"
            label="Обсудим задачу"
            onClick={() => setMenuOpen(false)}
            className="mt-6 flex min-h-14 items-center justify-center bg-[#CCFF00] text-sm font-semibold text-[#070709]"
          >
            Обсудить проект
          </TransitionLink>
        </nav>
        <div className="flex items-end justify-between text-xs leading-relaxed text-[#A2A4AE]">
          <div>
            Минск
            <br />
            <a href="mailto:hello@boxlab.studio" className="text-sm text-[#CCFF00]">
              hello@boxlab.studio
            </a>
          </div>
          <span className="font-mono tabular-nums">{time}</span>
        </div>
      </div>
    </>
  );
}
