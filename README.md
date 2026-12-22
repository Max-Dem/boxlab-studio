# BoxLab — сайт студии

Одностраничный по ощущению сайт студии дизайн-разработки: процедурная 3D-скульптура на WebGL
без готовых моделей, плавные переходы между страницами поверх одного canvas, интерактивная
лаборатория материала и форма брифа.

## Стек

- Next.js 16 (App Router) + TypeScript, статический экспорт (`output: "export"`)
- Tailwind CSS 4
- Three.js 0.187 / React Three Fiber / postprocessing
- GSAP (ScrollTrigger, Flip) + Lenis
- Шрифты: Onest (кириллица), Space Grotesk (латиница в заголовках), JetBrains Mono (цифры)

## Локальный запуск

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # сборка в папку out/
npm run typecheck  # проверка типов
```

## Публикация

Сборка делает GitHub Actions: workflow `.github/workflows/deploy.yml` собирает статический
сайт в `out/` и публикует его в Pages. Путь базы подставляется из имени репозитория через
`NEXT_PUBLIC_BASE_PATH`, поэтому при переименовании репозитория ссылка обновляется сама.

В настройках репозитория: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Отправьте изменения в ветку `main` — через минуту сайт обновится по адресу
`https://<логин>.github.io/<репозиторий>/`.

## Структура

```
app/            маршруты: /, /work, /work/[slug], /studio
components/     блоки страниц, UI, трёхмерная сцена (components/three)
context/        состояние сцены и переходов
data/           проекты, услуги, тексты кейсов
lib/            валидация брифа, GSAP, Lenis, утилиты
public/         статика и .nojekyll
```

Форма брифа проверяет поля в браузере и собирает письмо через `mailto:` — серверная часть не
нужна, сайт целиком статический.
