# RTS Decaux Fullstack Test Assignment

Это тестовое задание для позиции Fullstack Developer в RTS Decaux. Приложение представляет собой упрощённый внутренний service desk для создания и обработки заявок (tickets).

## Технологии

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **UI**: shadcn/ui, Tailwind CSS, Lucide React
- **Backend**: Supabase (Auth, PostgreSQL, Storage)
- **Безопасность**: Row Level Security (RLS)
- **Контейнеризация**: Docker, docker-compose

## Архитектура

### Роли пользователей
- **user**: обычный сотрудник (может создавать и управлять своими заявками)
- **admin**: администратор (доступ ко всем заявкам и пользователям)

### Схема базы данных

#### Таблицы
- `profiles`: профили пользователей (id, role, full_name, email, created_at)
- `tickets`: заявки (id, title, description, status, priority, created_by, assigned_to, created_at, updated_at)
- `comments`: комментарии к заявкам (id, ticket_id, author_id, body, created_at)
- `ticket_attachments`: вложения к заявкам (id, ticket_id, storage_path, uploaded_by, file_name, created_at)

#### Перечисления
- `user_role`: 'user', 'admin'
- `ticket_status`: 'open', 'in_progress', 'done'
- `ticket_priority`: 'low', 'medium', 'high'

## Row Level Security (RLS) политики

### Profiles
- Users can read own profile
- Admins can read all profiles
- Users can update own profile

### Tickets
- Users can view own tickets
- Admins can view all tickets
- Users can create tickets
- Users can update own tickets
- Admins can update all tickets

### Comments
- Users can view comments on accessible tickets
- Users can comment on own tickets
- Admins can comment on any ticket

### Ticket Attachments
- Users can view attachments on own tickets
- Users can upload attachments to own tickets
- Admins can manage all attachments

### Storage (tickets bucket)
- Users have access to own folder (by user ID)
- Admins have access to all folders

## Установка и запуск

### Предварительные требования
- Docker и docker-compose
- Supabase CLI (для локального запуска Supabase)

### Шаги запуска

1. **Клонируйте репозиторий**
   ```bash
   git clone <repository-url>
   cd rts-decaux-testtask
   ```

2. **Создайте файл окружения**
   ```bash
   cp .env.example .env
   ```
   Заполните переменные окружения (см. раздел "Переменные окружения")

3. **Запустите Supabase локально**
   
   В проекте настроен запуск локального Supabase через Docker Compose. 
   Просто выполните команду запуска всего проекта (шаг 5), и Supabase поднимется автоматически.

   Либо запустите вручную через CLI (если установлен):
   ```bash
   npx supabase start
   ```

4. **Примените миграции**
   Если используете локальный Supabase через Docker Compose, миграции применятся автоматически.
   Для удаленного проекта:
   ```bash
   npx supabase db reset
   ```

5. **Запустите приложение**
   ```bash
   docker-compose up --build
   ```
   
   Это поднимет:
   - Frontend на `http://localhost:3000`
   - Локальный Supabase (API: `http://localhost:54321`, Studio: `http://localhost:54323`)
   
   **Важно:** При первом запуске локального Supabase через docker-compose, посмотрите логи контейнера `supabase_cli_runner`, чтобы получить API ключи (`anon` и `service_role`):
   ```bash
   docker logs supabase_cli_runner
   ```
   Скопируйте их в `.env` файл, если хотите использовать локальную базу.

6. **Откройте приложение**
   Перейдите на http://localhost:3000

## Переменные окружения

Создайте файл `.env` в корне проекта:

```env
NEXT_PUBLIC_SUPABASE_URL=<сюда_remote_url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=<сюда_ввести_ключ>
```

Получить ключи можно командой `supabase status` после запуска Supabase локально.

## Структура проекта

```
front/                    # Next.js приложение
├── app/                  # App Router страницы
│   ├── login/           # Страница входа
│   ├── app/             # Защищённая зона
│   │   ├── tickets/     # Управление заявками
│   │   └── ...
├── types/               # TypeScript типы
├── utils/supabase/      # Supabase клиенты
└── ...

supabase/                # Supabase конфигурация
└── migrations/          # Миграции базы данных
```

## Разработка

### Запуск в режиме разработки
```bash
cd front
pnpm install
pnpm dev
```

### Сборка для продакшена
```bash
cd front
pnpm build
pnpm start
```

## What I would improve next

1. **Добавление unit и integration тестов** - покрыть основные компоненты и API endpoints тестами для обеспечения стабильности
2. **Улучшение UX/UI** - добавить анимации, улучшить мобильную адаптивность, добавить тёмную тему
3. **Добавление поиска и фильтрации** - реализовать полнотекстовый поиск по заявкам и фильтры по статусу, приоритету, дате
4. **Внедрение API rate limiting** - защитить API endpoints от злоупотреблений
5. **Добавление аудита действий** - логировать все изменения заявок для отслеживания истории
6. **Оптимизация производительности** - добавить pagination, lazy loading изображений, оптимизацию bundle size
7. **Внедрение CI/CD pipeline** - настроить автоматическое тестирование и деплой при пуше в main ветку