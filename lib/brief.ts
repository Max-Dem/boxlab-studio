export const BUDGETS = ["до $5 000", "$5 000–15 000", "$15 000–40 000", "от $40 000", "Нужна оценка"];

export const TASK_TAGS = ["3D / WebGL", "Айдентика", "Системы движения", "Сайт под ключ", "Шейдеры / R&D", "Консалтинг"];

export type BriefErrors = Partial<Record<"name" | "email" | "budget" | "tags" | "message", string>>;

export interface BriefInput {
  name: string;
  email: string;
  company: string;
  budget: string;
  message: string;
  tags: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateBrief(input: BriefInput): BriefErrors {
  const errors: BriefErrors = {};

  if (input.name.trim().length < 2) errors.name = "Введите имя — минимум 2 символа.";
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Укажите корректный email — например, name@company.by.";
  if (!BUDGETS.includes(input.budget)) errors.budget = "Выберите ориентир бюджета.";
  if (input.tags.length === 0 || input.tags.some((tag) => !TASK_TAGS.includes(tag))) {
    errors.tags = "Выберите хотя бы одно направление задачи.";
  }
  if (input.message.length > 2000) errors.message = "Описание задачи должно быть короче 2000 символов.";

  return errors;
}

export function createBriefReference(): string {
  return `BL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}
