import { TransitionLink } from "@/components/ui/TransitionLink";

export default function NotFound() {
  return (
    <div className="box-shell flex min-h-screen flex-col justify-center py-32">
      <p className="text-sm font-medium text-[#CCFF00]">Страница не найдена</p>
      <h1 className="mt-6 font-display text-[clamp(4rem,16vw,13rem)] font-bold leading-none tracking-tight text-[#F2F3F0]">
        404
      </h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-[#B7B9C2]">
        Такого адреса на сайте нет. Проверьте ссылку или вернитесь на главную — оттуда можно открыть все проекты.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <TransitionLink
          href="/"
          label="На главную"
          className="inline-flex min-h-12 items-center bg-[#CCFF00] px-6 text-sm font-semibold text-[#070709]"
        >
          На главную
        </TransitionLink>
        <TransitionLink
          href="/work"
          label="Все работы"
          className="inline-flex min-h-12 items-center border border-white/20 px-6 text-sm font-medium text-[#F2F3F0] hover:border-[#CCFF00]"
        >
          Смотреть работы
        </TransitionLink>
      </div>
    </div>
  );
}
