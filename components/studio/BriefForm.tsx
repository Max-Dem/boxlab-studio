"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Minus, Plus } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";
import { BUDGETS, TASK_TAGS, createBriefReference, validateBrief, type BriefErrors } from "@/lib/brief";

const FAQ = [
  {
    q: "Сколько длится типовой проект?",
    a: "Сайт с интерактивной 3D-графикой занимает от 8 до 14 недель: две недели уходят на исследование и концепцию, три-четыре — на дизайн и проверку графики на реальных устройствах, остальное время — на разработку и тестирование.",
  },
  {
    q: "Работаете ли с уже готовой айдентикой?",
    a: "Да. Адаптируем существующий фирменный стиль под веб и движение, не меняя его узнаваемые черты. Если айдентики пока нет, разработаем её в рамках проекта.",
  },
  {
    q: "Будет ли сайт тормозить на телефонах?",
    a: "С самого начала ограничиваем нагрузку на видеокарту: снижаем детализацию модели и плотность пикселей на мобильных устройствах, а при отключении WebGL показываем статичную иллюстрацию вместо пустого экрана.",
  },
  {
    q: "Останутся ли у нас исходники проекта?",
    a: "Да, полностью. По завершении передаём репозиторий с кодом, шрифтами и графикой, а также короткую инструкцию по настройке и публикации сайта. Вы не привязаны к нашей студии.",
  },
];

export default function BriefForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [budget, setBudget] = useState("$5 000–15 000");
  const [tags, setTags] = useState<string[]>(["3D / WebGL"]);
  const [errors, setErrors] = useState<BriefErrors>({});
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [reference, setReference] = useState("");
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));
  };

  const mailtoHref = useMemo(() => {
    const subject = `Бриф BoxLab [${budget}] — ${company || name || "Новый проект"}`;
    const body = [
      `Имя: ${name}`,
      `Email: ${email}`,
      `Компания: ${company || "—"}`,
      `Бюджет: ${budget}`,
      `Задачи: ${tags.join(", ")}`,
      "",
      "Описание:",
      message || "—",
      reference ? `\n` + `Номер брифа: ${reference}` : "",
    ].join("\n");
    return `mailto:hello@boxlab.studio?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [name, email, company, budget, tags, message, reference]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@boxlab.studio");
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = "mailto:hello@boxlab.studio";
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const foundErrors = validateBrief({ name, email, company, budget, message, tags });

    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      const firstKey = Object.keys(foundErrors)[0];
      document.getElementById(`brief-${firstKey}`)?.focus();
      return;
    }

    setErrors({});
    setReference(createBriefReference());
    setStatus("success");
  };

  return (
    <section id="brief" className="box-shell scroll-mt-24 py-24 sm:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="text-sm font-medium text-[#CCFF00]">Контакты и бриф</p>
          <h2 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-5xl">
            Расскажите о задаче
          </h2>
        </div>
        <span className="text-sm text-[#A2A4AE]">Отвечаем в течение 2 рабочих дней · подпишем NDA, если нужно</span>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <div className="border border-white/10 bg-[#0C0D11]/90 p-6 backdrop-blur-md sm:p-8">
            <p className="text-xs font-medium text-[#A2A4AE]">Почта студии</p>
            <a
              href="mailto:hello@boxlab.studio"
              className="mt-3 block font-display text-xl font-bold tracking-tight text-[#F2F3F0] underline decoration-[#CCFF00]/50 underline-offset-8 transition-colors hover:text-[#CCFF00] sm:text-2xl"
            >
              hello@boxlab.studio
            </a>

            <button
              type="button"
              onClick={copyEmail}
              className="mt-5 flex min-h-11 items-center gap-2 border border-white/15 px-4 text-xs font-medium text-[#D4D6DE] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#CCFF00]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Скопировано" : "Скопировать адрес"}
            </button>

            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#A2A4AE]">
              <div>
                <div className="font-semibold text-[#F2F3F0]">Где мы</div>
                <div className="mt-1">Минск, работаем удалённо</div>
              </div>
              <div>
                <div className="font-semibold text-[#F2F3F0]">Часы работы</div>
                <div className="mt-1">Пн–Пт, 10:00–19:00</div>
                <div className="mt-1 text-[#CCFF00]">Берём проекты на Q1 2027</div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10">
            <p className="py-4 text-xs font-medium text-[#A2A4AE]">Частые вопросы перед стартом</p>
            {FAQ.map((item, index) => {
              const open = openFaq === index;
              return (
                <div key={item.q} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : index)}
                    className="flex w-full min-h-16 items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#F2F3F0] transition-colors hover:text-[#CCFF00]"
                  >
                    <span>{item.q}</span>
                    {open ? <Minus className="h-4 w-4 shrink-0 text-[#CCFF00]" /> : <Plus className="h-4 w-4 shrink-0 text-[#A2A4AE]" />}
                  </button>
                  <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="pb-5 text-sm leading-relaxed text-[#A2A4AE]">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          {status === "success" ? (
            <div className="glass-panel border-[#CCFF00]/40 p-8 sm:p-12" role="status" aria-live="polite">
              <div className="flex h-14 w-14 items-center justify-center bg-[#CCFF00] text-[#070709]">
                <Check className="h-7 w-7" />
              </div>
              <p className="mt-8 text-sm font-medium text-[#CCFF00]">Данные проверены</p>
              <h3 className="mt-3 font-display-ru text-3xl font-bold tracking-[-0.02em] text-[#F2F3F0] sm:text-4xl">
                Осталось отправить письмо
              </h3>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C7C9D1]">
                {name}, мы сформировали письмо со всеми ответами и номером заявки <span className="font-mono text-sm text-[#F2F3F0]">{reference}</span>. Нажмите кнопку ниже — откроется ваш почтовый клиент, в нём достаточно нажать «Отправить».
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                <span className="border border-white/15 px-3 py-2 text-xs text-[#D8DAE2]">Бюджет: {budget}</span>
                {tags.map((tag) => (
                  <span key={tag} className="border border-[#CCFF00]/30 px-3 py-2 text-xs text-[#CCFF00]">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-12 items-center gap-3 bg-[#CCFF00] px-6 text-sm font-semibold text-[#070709] transition-colors hover:bg-white"
                >
                  Открыть письмо в почте
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setReference("");
                  }}
                  className="inline-flex min-h-12 items-center border border-white/20 px-6 text-sm font-medium text-[#F2F3F0] hover:border-[#CCFF00]"
                >
                  Изменить ответы
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="glass-panel p-6 sm:p-10">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="brief-name" className="block text-sm font-medium text-[#D4D6DE]">
                    Ваше имя <span className="text-[#CCFF00]">*</span>
                  </label>
                  <input
                    id="brief-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "brief-name-error" : undefined}
                    placeholder="Алексей"
                    className="mt-3 min-h-12 w-full border-b border-white/20 bg-transparent px-1 text-base text-[#F2F3F0] placeholder:text-[#5E616B] focus:border-[#CCFF00] focus:outline-none"
                  />
                  {errors.name && (
                    <p id="brief-name-error" role="alert" className="mt-2 text-xs text-[#FF7B9C]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="brief-email" className="block text-sm font-medium text-[#D4D6DE]">
                    Рабочий email <span className="text-[#CCFF00]">*</span>
                  </label>
                  <input
                    id="brief-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "brief-email-error" : undefined}
                    placeholder="you@company.by"
                    className="mt-3 min-h-12 w-full border-b border-white/20 bg-transparent px-1 text-base text-[#F2F3F0] placeholder:text-[#5E616B] focus:border-[#CCFF00] focus:outline-none"
                  />
                  {errors.email && (
                    <p id="brief-email-error" role="alert" className="mt-2 text-xs text-[#FF7B9C]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-7">
                <label htmlFor="brief-company" className="block text-sm font-medium text-[#D4D6DE]">
                  Компания или бренд
                </label>
                <input
                  id="brief-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  placeholder="Название компании (необязательно)"
                  className="mt-3 min-h-12 w-full border-b border-white/20 bg-transparent px-1 text-base text-[#F2F3F0] placeholder:text-[#5E616B] focus:border-[#CCFF00] focus:outline-none"
                />
              </div>

              <fieldset className="mt-8" aria-describedby={errors.budget ? "brief-budget-error" : undefined}>
                <legend className="text-sm font-medium text-[#D4D6DE]">Ориентир бюджета</legend>
                <div id="brief-budget" className="mt-3 flex flex-wrap gap-2">
                  {BUDGETS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={budget === option}
                      onClick={() => setBudget(option)}
                      className={`min-h-11 border px-4 text-xs font-medium transition-colors ${
                        budget === option
                          ? "border-[#CCFF00] bg-[#CCFF00] font-semibold text-[#070709]"
                          : "border-white/15 text-[#C7C9D1] hover:border-white/40"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {errors.budget && <p className="mt-2 text-xs text-[#FF7B9C]">{errors.budget}</p>}
              </fieldset>

              <fieldset className="mt-8" aria-describedby={errors.tags ? "brief-tags-error" : undefined}>
                <legend className="text-sm font-medium text-[#D4D6DE]">Что нужно сделать <span className="text-[#CCFF00]">*</span></legend>
                <div id="brief-tags" className="mt-3 flex flex-wrap gap-2">
                  {TASK_TAGS.map((tag) => {
                    const selected = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          toggleTag(tag);
                          if (errors.tags) setErrors((prev) => ({ ...prev, tags: undefined }));
                        }}
                        className={`flex min-h-11 items-center gap-2 border px-4 text-xs font-medium transition-colors ${
                          selected
                            ? "border-[#CCFF00]/70 bg-[#CCFF00]/12 text-[#CCFF00]"
                            : "border-white/15 text-[#C7C9D1] hover:border-white/40"
                        }`}
                      >
                        <span className={`h-2 w-2 ${selected ? "bg-[#CCFF00]" : "border border-white/30"}`} />
                        {tag}
                      </button>
                    );
                  })}
                </div>
                {errors.tags && (
                  <p id="brief-tags-error" role="alert" className="mt-2 text-xs text-[#FF7B9C]">
                    {errors.tags}
                  </p>
                )}
              </fieldset>

              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <label htmlFor="brief-message" className="text-sm font-medium text-[#D4D6DE]">
                    О задаче своими словами
                  </label>
                  <span className="font-mono text-[10px] text-[#7E818B] tabular-nums">{message.length}/2000</span>
                </div>
                <textarea
                  id="brief-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Контекст продукта, сроки, ссылки на референсы и что должно измениться после запуска…"
                  className="mt-3 w-full resize-y border border-white/15 bg-[#070709]/70 p-4 text-base leading-relaxed text-[#F2F3F0] placeholder:text-[#666973] focus:border-[#CCFF00] focus:outline-none"
                />
                {errors.message && <p className="mt-2 text-xs text-[#FF7B9C]">{errors.message}</p>}
              </div>

              <div className="mt-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <p className="max-w-xs text-xs leading-relaxed text-[#8E919B]">
                  Форма проверит поля и подготовит письмо — отправка произойдёт из вашего почтового приложения.
                </p>
                <Magnetic strength={0.25}>
                  <button
                    type="submit"
                    className="group flex min-h-14 items-center gap-4 bg-[#CCFF00] px-8 text-sm font-semibold text-[#070709] transition-colors duration-300 hover:bg-white"
                  >
                    <span>Подготовить письмо</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </button>
                </Magnetic>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
