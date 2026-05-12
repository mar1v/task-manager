# Personal Task & Collaborative Notes Manager

## Обрана архітектура — Feature-Sliced Design (FSD)

```
src/
├── app/                    # Провайдери, роутинг, глобальні стилі
│   ├── providers/
│   │   ├── QueryProvider.tsx
│   │   └── index.tsx
│   └── main.tsx
│
├── pages/                  # Сторінки (composable з features)
│   └── dashboard/
│       ├── ui/DashboardPage.tsx
│       └── index.ts
│
├── features/               # Бізнес-логіка (що робить юзер)
│   ├── task-filter/        # Фільтрація та пошук
│   │   ├── model/filterAtoms.ts   ← Jotai atoms (UI state)
│   │   └── ui/TaskFilter.tsx
│   └── task-mutations/     # CRUD операції
│       ├── model/useTasks.ts      ← TanStack Query mutations
│       └── ui/AddTaskForm.tsx
│
├── entities/               # Доменні сутності
│   └── task/
│       ├── model/types.ts
│       └── ui/TaskCard.tsx
│
└── shared/                 # Перевикористовувані утиліти
    ├── api/
    │   └── todosApi.ts     ← Всі виклики API
    └── ui/
        └── Spinner.tsx
```

**Чому FSD?** Архітектура дозволяє чітко розмежувати відповідальності: `shared/api` — лише HTTP виклики, `entities/task` — лише відображення однієї таски, `features/task-mutations` — логіка взаємодії. Кожен шар залежить лише від нижчих шарів.

## State Management

| Стан                         | Інструмент         | Чому                                             |
| ---------------------------- | ------------------ | ------------------------------------------------ |
| Список задач, loading, error | **TanStack Query** | Server state — дані з API, кешування, refetching |
| Фільтр (all/done/pending)    | **Jotai**          | UI state — не залежить від сервера               |
| Пошуковий рядок              | **Jotai**          | UI state — локальний, синхронний                 |
| Стан модального вікна        | **Jotai**          | UI state — відкрито/закрито                      |

**Ключовий принцип:** Jotai не знає нічого про API. TanStack Query не знає нічого про UI-стан фільтрів. Фільтрація відбувається у компоненті — беремо дані з Query кешу, фільтруємо через Jotai атоми.

## Optimistic Updates та Rollback

При додаванні/видаленні:

1. Миттєво оновлюємо кеш (`queryClient.setQueryData`) — юзер бачить зміну
2. Відправляємо запит на сервер
3. При помилці — `onError` відкочує кеш до попереднього стану (`context.previousTasks`)
4. `onSettled` — інвалідуємо кеш для синхронізації з сервером

## Запуск

```bash
git clone <repo-url>
cd task-manager
npm install
npm run dev
```

Відкрити [http://localhost:5173](http://localhost:5173)

## Demo

https://task-manager-five-sandy-71.vercel.app/

## Стек

- **React 18** + **TypeScript**
- **Vite** — збірка
- **TanStack Query v5** — server state, кешування, optimistic updates
- **Jotai** — UI state (фільтр, пошук, модалка)
- **Tailwind CSS v3** — стилізація
- **JSONPlaceholder** — mock API
