import { NextResponse } from "next/server";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_BUDGETS = new Set(["до $5 000", "$5 000–15 000", "$15 000–40 000", "от $40 000", "Нужна оценка"]);
const ALLOWED_TAGS = new Set([
  "3D / WebGL",
  "Айдентика",
  "Системы движения",
  "Сайт под ключ",
  "Шейдеры / R&D",
  "Консалтинг",
]);

interface BriefPayload {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  budget?: unknown;
  message?: unknown;
  tags?: unknown;
}

export async function POST(request: Request) {
  let body: BriefPayload;
  try {
    body = (await request.json()) as BriefPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректный формат запроса." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const budget = typeof body.budget === "string" ? body.budget : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const tags = Array.isArray(body.tags) ? body.tags.filter((tag): tag is string => typeof tag === "string") : [];

  if (name.length < 2) errors.name = "Укажите имя (минимум 2 символа).";
  if (!EMAIL_PATTERN.test(email)) errors.email = "Проверьте формат email — например, name@company.by.";
  if (!ALLOWED_BUDGETS.has(budget)) errors.budget = "Выберите ориентир бюджета.";
  if (tags.length === 0 || tags.some((tag) => !ALLOWED_TAGS.has(tag))) {
    errors.tags = "Выберите хотя бы одно направление задачи.";
  }
  if (message.length > 2000) errors.message = "Описание задачи должно быть короче 2000 символов.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const reference = `BL-${stamp}`;

  return NextResponse.json(
    {
      ok: true,
      reference,
      receivedAt: new Date().toISOString(),
      summary: {
        name,
        email,
        company: typeof body.company === "string" ? body.company.trim().slice(0, 120) : "",
        budget,
        tags,
      },
    },
    { status: 201 },
  );
}
