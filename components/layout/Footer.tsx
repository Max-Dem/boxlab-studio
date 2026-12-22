import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#08080B]/92 backdrop-blur-xl">
      <div className="box-shell py-16 sm:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-sm font-medium text-[#CCFF00]">Открыты для новых проектов</p>
            <TransitionLink
              href="/studio#brief"
              label="Обсудить проект"
              cursorText="НАПИСАТЬ"
              className="group mt-4 inline-flex flex-wrap items-center gap-x-5 font-display-ru text-[clamp(2.5rem,6.5vw,6.2rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#F2F3F0]"
            >
              <span className="transition-colors duration-300 group-hover:text-[#CCFF00]">Обсудим вашу задачу</span>
              <ArrowUpRight className="h-[0.75em] w-[0.75em] text-[#CCFF00] transition-transform duration-300 group-hover:translate-x-2 group-hover:-translate-y-2" />
            </TransitionLink>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <div className="glass-panel w-full max-w-sm p-6">
              <p className="text-sm leading-relaxed text-[#D4D6DE]">
                Напишите пару строк о продукте и сроках — ответим с предварительной оценкой и примерами похожих работ в течение двух рабочих дней.
              </p>
              <a
                href="mailto:hello@boxlab.studio"
                className="mt-5 inline-flex min-h-11 items-center gap-2 font-display text-sm font-bold text-[#CCFF00] underline-offset-4 hover:underline"
              >
                hello@boxlab.studio
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#8B8E98] sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 BoxLab — дизайн, 3D и WebGL</span>
          <span>Минск · UTC+3</span>
          <span className="text-[#C9CBD4]">Процедурная графика без готовых моделей</span>
        </div>
      </div>
    </footer>
  );
}
