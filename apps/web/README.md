# GymLog Web

Клиентское React-приложение на TypeScript и Vite. Bun используется как менеджер пакетов и для запуска команд.

## Разработка

Из корня репозитория:

```bash
bun install
bun run --cwd apps/web dev
```

## Проверки

```bash
bun run --cwd apps/web lint
bun run --cwd apps/web build
```

Команда `build` создаёт статическую production-сборку в `apps/web/dist`. Для локальной проверки сборки используйте:

```bash
bun run --cwd apps/web preview
```
