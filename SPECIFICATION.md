# Техническая спецификация Telegram-бота ЧЛХЛ (`https://chlhl.ru`)

> **Назначение документа**: Формальная инженерная спецификация, достаточная для независимой разработки и воспроизведения Telegram-бота любым ИИ-агентом или разработчиком на Python.

---

## 1. Общие требования и технологический стек

- **Язык и версия**: Python `3.11+`
- **Telegram Bot Framework**: `aiogram >= 3.13` (асинхронный, нативный `Router`, `FSMContext`, `InlineKeyboardBuilder`, `CallbackData` фабрики)
- **Конфигурация и секреты**: `python-dotenv` — токен `BOT_TOKEN` загружается строго из файла `.env` в корне проекта (`os.getenv("BOT_TOKEN")`). При отсутствии или пустом значении бот обязан завершать запуск с понятной ошибкой логирования.
- **База данных**: SQLite (`aiosqlite` + встроенный `sqlite3` / миграционный инициализатор при старте). Файл БД хранится строго в отдельной директории `/data` (по умолчанию `./data/chlhl_bot.db`). Директория `/data` создаётся автоматически (`Path("data").mkdir(parents=True, exist_ok=True)`), если отсутствует.
- **Парсинг сайта**: `playwright` (headless Chromium) + `beautifulsoup4` + `lxml` (и `httpx` для вспомогательных запросов).
  - **Критическое техническое замечание по `https://chlhl.ru`**: сайт защищён **SafeLine WAF** с JS-проверкой (`SafeLineChallenge`), поэтому обычные HTTP-запросы (`requests`/`httpx` без cookies браузера) получают HTTP `403` / страницу дешифровки WAF. Парсер обязан либо выполнять загрузку страниц через headless Chromium (`playwright`), либо получать валидные session/WAF-cookies через браузерный контекст и переиспользовать их.
- **Планировщик задач**: `APScheduler >= 3.10` (`AsyncIOScheduler`) с часовым поясом лиги (`TIMEZONE=Asia/Yekaterinburg`, UTC+5 для Челябинска).
- **Логирование**: стандартный `logging` + `RotatingFileHandler` + таблица аудита в SQLite.

### 1.1. Структура проекта

```text
chlhl-telegram-bot/
├── .env                    # Локальные секреты (не коммитится в git)
├── .env.example            # Шаблон переменных окружения
├── requirements.txt        # Зависимости Python
├── main.py                 # Точка входа: инициализация БД, первичный парсинг, запуск планировщика и бота
├── config.py               # Загрузка .env и валидация конфигурации
├── data/                   # Отдельная папка для файла БД и логов аудита
│   ├── chlhl_bot.db        # Основная база данных SQLite
│   └── bot_audit.log       # Журнал аудита и системных событий (JSONL / текст)
├── db/
│   ├── __init__.py
│   ├── schema.py           # DDL-инициализация таблиц и индексов
│   └── repository.py       # CRUD-методы, upsert матчей, подписки, аудит пользователей
├── scraper/
│   ├── __init__.py
│   ├── client.py           # Playwright/HTTP клиент с обходом SafeLine WAF, таймаутами и ретраями
│   ├── parser.py           # Извлечение дивизионов, команд, будущих и прошедших игр
│   └── sync_service.py     # Сверка снапшота с БД (diff), определение новых/изменённых игр
├── bot/
│   ├── __init__.py
│   ├── keyboards.py        # Inline-клавиатуры, пагинация, кнопка «В главное меню»
│   ├── callbacks.py        # Типизированные CallbackData-классы
│   ├── handlers/
│   │   ├── start.py        # /start, регистрация и логирование первого подключения
│   │   ├── games.py        # Будущие и прошедшие игры (по дивизионам и по командам)
│   │   └── subscriptions.py# Подписки и отписки на дивизионы/команды (мультивыбор)
│   └── notifier.py         # Рассылка уведомлений подписчикам при обновлениях
└── scheduler/
    └── jobs.py             # Задача обновления при старте и каждый астрономический час (00 минут)
```

### 1.2. Переменные окружения (`.env.example`)

```dotenv
BOT_TOKEN=1234567890:AAF_your_telegram_bot_token_here
DB_PATH=data/chlhl_bot.db
AUDIT_LOG_PATH=data/bot_audit.log
BASE_URL=https://chlhl.ru
TIMEZONE=Asia/Yekaterinburg
SCRAPE_TIMEOUT_MS=30000
SCRAPE_HEADLESS=true
```

---

## 2. Спецификация парсера сайта `https://chlhl.ru`

Источник данных: **ЧЛХЛ (Челябинская любительская хоккейная лига)** — `https://chlhl.ru`.

### 2.1. Контракт извлечения данных

Парсер обязан собирать 4 уровня сущностей в рамках одного цикла синхронизации:

1. **Дивизионы (`divisions`)**
   - `external_id`: строковый идентификатор / slug / ID из URL дивизиона на `chlhl.ru`
   - `name`: человекочитаемое название дивизиона (например, «Дивизион Мастер», «Первый дивизион» и т.д.)
   - `season`: название/год текущего сезона (если присутствует на странице)
   - `url`: канонический URL страницы дивизиона

2. **Команды (`teams`)**
   - `external_id`: строковый идентификатор / slug / ID команды из URL
   - `division_id`: внешний ключ на дивизион в БД
   - `name`: официальное название команды на сайте
   - `url`: URL страницы команды (если имеется)

3. **Будущие игры команды (`upcoming_games`)**
   Для каждой предстоящей игры в расписании извлекаются:
   - `match_date`: дата (день) проведения игры (нормализация к `YYYY-MM-DD`, а также исходная строка при необходимости)
   - `match_time`: время начала игры (`HH:MM`)
   - `score`: поле счёта (для будущей игры `NULL` или `"-:-"` / `"—"` — сохраняется в структуре таблицы согласно требованиям)
   - `opponent_name`: название команды-соперника
   - `opponent_team_id`: ссылка на `teams.id` соперника (если найден в БД)
   - `stadium`: название ледовой арены / стадиона (место проведения)
   - `stadium_address`: адрес стадиона (берётся со страницы матча / карточки арены / справочника стадионов сайта)
   - `is_home`: флаг «хозяева/гости» (помогает корректно формировать карточку игры относительно выбранной команды)

4. **Прошедшие игры команды (`past_games`)**
   Для каждой сыгранной игры извлекаются:
   - `match_date`: день проведения игры (`YYYY-MM-DD`)
   - `match_time`: время начала игры (`HH:MM`)
   - `score`: итоговый счёт матча (например, `"5:3"`, `"2:1 Б"`, `"3:4 ОТ"`)
   - `opponent_name`: название команды-соперника
   - `opponent_team_id`: ссылка на `teams.id` соперника (если найден)
   - `stadium`: название стадиона
   - `stadium_address`: адрес стадиона
   - `is_home`: флаг домашнего/гостевого статуса

### 2.2. Обработка адресов стадионов

Если на странице расписания указано только название арены (без улицы и дома), парсер обязан:
1. Переходить на страницу/всплывающую карточку стадиона или раздел «Арены / Стадионы» на `chlhl.ru` и кэшировать словарь `stadium_name -> stadium_address` в рамках прогона.
2. Заполнять `stadium_address` в таблицах `upcoming_games` и `past_games`. Если адрес на сайте отсутствует, сохранять пустую строку `""` с логированием предупреждения, не падая с исключением.

### 2.3. Устойчивость, защита от сбоев и SafeLine WAF

- Использовать единый контекст Chromium (`playwright.async_api`) с User-Agent актуального десктопного браузера, отключённым `webdriver`-флагом и ожиданием прохождения JS-челленджа SafeLine (`wait_for_load_state("networkidle")` + проверка отсутствия `#slg-box` / наличия целевого DOM).
- Таймаут на страницу: `30 секунд`, количество повторов: `3` с экспоненциальной паузой (`2s`, `5s`, `10s`).
- Атомарность обновления: если цикл парсинга завершился фатальной сетевой ошибкой (сайт недоступен или WAF заблокировал), **существующие данные в SQLite не удаляются**; бот продолжает обслуживать пользователей из последнего успешного снапшота и повторяет попытку на следующем часовом цикле.
- Повторное использование дедупликационного ключа `external_key` (хеш SHA-256 от `division_id + team_id + match_date + match_time + opponent_name` или ID матча с сайта) позволяет обновлять перенесённое время/стадион и выявлять появление счёта (переход игры из `upcoming_games` в `past_games`).

---

## 3. Схема базы данных SQLite (`/data/chlhl_bot.db`)

Все таблицы создаются в файле `./data/chlhl_bot.db` с включёнными внешними ключами (`PRAGMA foreign_keys = ON;`) и режимом журналирования `WAL` (`PRAGMA journal_mode = WAL;`) для безопасного конкурентного чтения ботом и записи парсером.

### 3.1. Обязательные таблицы предметной области

```sql
-- 1. Таблица с дивизионами
CREATE TABLE IF NOT EXISTS divisions (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id     TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    season          TEXT,
    url             TEXT,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Таблица с командами
CREATE TABLE IF NOT EXISTS teams (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id     TEXT NOT NULL UNIQUE,
    division_id     INTEGER NOT NULL,
    name            TEXT NOT NULL,
    url             TEXT,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE
);

-- 3. Таблица с результатами игр (прошедшие игры)
-- Сохраняем: день, время, счёт, соперника, стадион, адрес
CREATE TABLE IF NOT EXISTS past_games (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    external_key    TEXT NOT NULL UNIQUE,
    division_id     INTEGER NOT NULL,
    team_id         INTEGER NOT NULL,
    opponent_team_id INTEGER,
    match_date      TEXT NOT NULL,          -- YYYY-MM-DD
    match_time      TEXT NOT NULL,          -- HH:MM
    score           TEXT NOT NULL,          -- Например: '4:2', '3:2 ОТ'
    opponent_name   TEXT NOT NULL,
    stadium         TEXT NOT NULL DEFAULT '',
    stadium_address TEXT NOT NULL DEFAULT '',
    is_home         INTEGER NOT NULL DEFAULT 1, -- 1 = хозяева, 0 = гости
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (opponent_team_id) REFERENCES teams(id) ON DELETE SET NULL
);

-- 4. Таблица с предстоящими играми (будущие игры)
-- Сохраняем: день, время, счёт, соперника, стадион, адрес
CREATE TABLE IF NOT EXISTS upcoming_games (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    external_key    TEXT NOT NULL UNIQUE,
    division_id     INTEGER NOT NULL,
    team_id         INTEGER NOT NULL,
    opponent_team_id INTEGER,
    match_date      TEXT NOT NULL,          -- YYYY-MM-DD
    match_time      TEXT NOT NULL,          -- HH:MM
    score           TEXT DEFAULT NULL,      -- NULL или '—' до завершения игры
    opponent_name   TEXT NOT NULL,
    stadium         TEXT NOT NULL DEFAULT '',
    stadium_address TEXT NOT NULL DEFAULT '',
    is_home         INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (opponent_team_id) REFERENCES teams(id) ON DELETE SET NULL
);
```

### 3.2. Таблицы пользователей, подписок и аудита

```sql
-- 5. Профили пользователей Telegram (вся извлечённая информация об аккаунте)
CREATE TABLE IF NOT EXISTS users (
    telegram_id                 INTEGER PRIMARY KEY,
    is_bot                      INTEGER NOT NULL DEFAULT 0,
    first_name                  TEXT,
    last_name                   TEXT,
    full_name                   TEXT,
    username                    TEXT,
    language_code               TEXT,
    is_premium                  INTEGER,
    added_to_attachment_menu    INTEGER,
    can_join_groups             INTEGER,
    can_read_all_group_messages INTEGER,
    supports_inline_queries     INTEGER,
    chat_id                     INTEGER,
    chat_type                   TEXT,
    raw_user_json               TEXT NOT NULL,  -- Полный JSON-слепок объекта User от Telegram API
    first_connected_at          TEXT NOT NULL,  -- ISO-8601 UTC время первого подключения
    last_active_at              TEXT NOT NULL
);

-- 6. Активные подписки пользователей на дивизионы и команды (многие-ко-многим)
CREATE TABLE IF NOT EXISTS subscriptions (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id     INTEGER NOT NULL,
    target_type     TEXT NOT NULL CHECK (target_type IN ('division', 'team')),
    target_id       INTEGER NOT NULL,
    is_active       INTEGER NOT NULL DEFAULT 1,
    subscribed_at   TEXT NOT NULL,
    unsubscribed_at TEXT,
    UNIQUE (telegram_id, target_type, target_id),
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
);

-- 7. Неизменяемый журнал аудита (подключения, подписки, отписки)
CREATE TABLE IF NOT EXISTS user_audit_logs (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id     INTEGER NOT NULL,
    event_type      TEXT NOT NULL CHECK (
                        event_type IN (
                            'first_connect',
                            'subscribe_division',
                            'unsubscribe_division',
                            'subscribe_team',
                            'unsubscribe_team'
                        )
                    ),
    target_type     TEXT,               -- 'division' | 'team' | NULL
    target_id       INTEGER,
    target_name     TEXT,
    event_at        TEXT NOT NULL,      -- ISO-8601 UTC время события
    user_snapshot   TEXT NOT NULL,      -- JSON со всеми полями Telegram User на момент события
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_teams_division ON teams(division_id);
CREATE INDEX IF NOT EXISTS idx_upcoming_team_date ON upcoming_games(team_id, match_date, match_time);
CREATE INDEX IF NOT EXISTS idx_upcoming_div_date ON upcoming_games(division_id, match_date, match_time);
CREATE INDEX IF NOT EXISTS idx_past_team_date ON past_games(team_id, match_date DESC);
CREATE INDEX IF NOT EXISTS idx_past_div_date ON past_games(division_id, match_date DESC);
CREATE INDEX IF NOT EXISTS idx_subs_active ON subscriptions(target_type, target_id, is_active);
CREATE INDEX IF NOT EXISTS idx_audit_user_time ON user_audit_logs(telegram_id, event_at DESC);
```

---

## 4. Пользовательский интерфейс и сценарии работы бота (UX)

Бот управляется полностью через **Inline-кнопки (`InlineKeyboardMarkup`)** и редактирование текущего сообщения (`callback.message.edit_text(...)`), чтобы не засорять чат. Текстовые команды (`/start`, `/menu`) всегда открывают свежее Главное меню.

### 4.1. Главное меню

Команда `/start` или нажатие кнопки возврата отображают Главное меню:
- `📅 Будущие игры` (`menu:upcoming`)
- `🏒 Прошедшие игры` (`menu:past`)
- `🔔 Подписки` (`menu:subs`)

### 4.2. Раздел «Будущие игры» (`menu:upcoming`)

1. Пользователю предлагается выбрать способ просмотра:
   - `🏆 По дивизионам` (`upcoming:by_div`)
   - `👥 По командам` (`upcoming:by_team`)
   - `🏠 В главное меню` (`menu:main`)
2. **Подсказка и выбор дивизиона**: пользователь может не знать точных названий дивизионов. Бот **всегда выводит полный список доступных дивизионов в виде Inline-кнопок** (с пагинацией по 8 кнопок на страницу, если их больше 8).
3. **Подсказка и выбор команды**: пользователь может не знать точного названия команды. При выборе «По командам» бот сначала предлагает:
   - Выбрать дивизион из подсказки (чтобы быстро сузить список), **либо**
   - Нажать `📋 Показать все команды` (с постраничным списком кнопок и поддержкой текстового поиска по подстроке названия команды через FSM-состояние — введённый текст фильтрует кнопки-подсказки).
4. **Формат вывода карточки будущих игр**:
   - Для выбранного дивизиона или команды выводятся ближайшие игры (сортировка `match_date ASC, match_time ASC`, по умолчанию 10 игр на страницу с кнопками «◀️ Назад» / «▶️ Далее»):
     ```text
     📅 15.12.2026 · ⏰ 20:30
     ⚔️ Соперник: <opponent_name>
     🏟 Стадион: <stadium>
     📍 Адрес: <stadium_address>
     ```
     *(При просмотре «По дивизиону» дополнительно отображается пара: `<Команда 1> — <Соперник>`.)*
5. **Обязательная навигация**: на каждом экране раздела присутствуют кнопки `◀️ Назад` и `🏠 В главное меню`.

### 4.3. Раздел «Прошедшие игры» (`menu:past`)

1. Аналогичный выбор режима:
   - `🏆 По дивизионам` (`past:by_div`)
   - `👥 По командам` (`past:by_team`)
   - `🏠 В главное меню` (`menu:main`)
2. Пользователь выбирает дивизион или команду из **интерактивных подсказок** (списка кнопок / поиска).
3. **Формат вывода карточки прошедших игр** (сортировка `match_date DESC, match_time DESC`):
   ```text
   📆 28.11.2026 · ⏰ 19:15
   🏒 Счёт: 4 : 2 · Соперник: <opponent_name>
   🏟 Стадион: <stadium> (<stadium_address>)
   ```
4. На каждом экране присутствует кнопка `🏠 В главное меню`.

### 4.4. Раздел «Подписки» (`menu:subs`)

Пользователь может подписаться на обновления:
- на **один или несколько дивизионов**;
- на **одну или несколько команд**;
- комбинировать подписки на дивизионы и отдельные команды.

Сценарий работы:
1. Экран «Мои подписки» показывает текущие активные подписки пользователя и кнопки:
   - `🏆 Подписаться на дивизионы` (`subs:divisions`)
   - `👥 Подписаться на команды` (`subs:teams`)
   - `🏠 В главное меню` (`menu:main`)
2. **Экран выбора дивизионов (мультивыбор)**:
   - Бот выводит все дивизионы из БД как кнопки-переключатели (подсказка пользователю):
     - `✅ Дивизион А` (нажатие отписывает)
     - `⬜ Дивизион Б` (нажатие подписывает)
   - Нажатие мгновенно обновляет таблицу `subscriptions`, пишет событие `subscribe_division` / `unsubscribe_division` в `user_audit_logs` и перерисовывает кнопки.
3. **Экран выбора команд (мультивыбор)**:
   - Бот сначала предлагает выбрать дивизион (чтобы подсказать команды внутри него) или открыть общий список команд с пагинацией.
   - Каждая команда отображается кнопкой-переключателем `✅ <Команда>` / `⬜ <Команда>`.
   - Нажатие мгновенно сохраняет подписку/отписку в БД и логирует событие `subscribe_team` / `unsubscribe_team`.
4. На **каждом** экране подписок всегда доступна кнопка `🏠 В главное меню`.

---

## 5. Расписание обновлений и система уведомлений

### 5.1. Триггеры обновления данных

1. **При старте приложения**:
   - В `main.py` до начала обработки/или сразу при запуске цикла событий выполняется `await sync_league_data(bot, db, is_startup=True)`.
   - Данные в SQLite актуализируются сразу после старта сервиса.
2. **Раз в астрономический час**:
   - Планировщик `APScheduler` (`AsyncIOScheduler`) регистрирует задачу с `CronTrigger(minute=0, timezone=TIMEZONE)`.
   - Запуск происходит строго в `00:00, 01:00, 02:00, 03:00, ..., 23:00` (астрономический час, `coalesce=True`, `max_instances=1`, `misfire_grace_time=300`).

### 5.2. Уведомления подписчикам (Diff & Notify)

При каждом плановом обновлении после сверки нового снапшота с БД выявляются изменения:
- Появилась новая предстоящая игра (`upcoming_games` INSERT) -> уведомление подписчикам дивизиона и обеих команд (с датой, временем, стадионом, адресом и соперником).
- Изменились дата, время, стадион или адрес предстоящей игры (`upcoming_games` UPDATE) -> уведомление с пометкой «Изменение в расписании».
- Появился результат прошедшей игры (`past_games` INSERT или перевод из `upcoming_games` в `past_games`) -> уведомление со счётом, соперником и датой матча.

**Дедупликация рассылки**: если пользователь подписан одновременно и на дивизион, и на команду внутри этого дивизиона, за одно событие матча он должен получить **ровно одно** уведомление (множество `set[int]` уникальных `telegram_id`).

---

## 6. Логирование аккаунтов и аудит действий

При **любом** входящем взаимодействии (`Message`, `CallbackQuery`) срабатывает middleware/хендлер сбора данных пользователя:

### 6.1. Какие данные аккаунта извлекаются и сохраняются

Из объекта `event.from_user` (`aiogram.types.User`) и `chat` извлекаются **все доступные поля**:
- `telegram_id` (`user.id`)
- `is_bot` (`user.is_bot`)
- `first_name` (`user.first_name`)
- `last_name` (`user.last_name`)
- `full_name` (`user.full_name`)
- `username` (`user.username`)
- `language_code` (`user.language_code`)
- `is_premium` (`user.is_premium`)
- `added_to_attachment_menu` (`user.added_to_attachment_menu`)
- `can_join_groups`, `can_read_all_group_messages`, `supports_inline_queries` (если присутствуют)
- `chat_id`, `chat_type`
- `raw_user_json`: полная сериализация `user.model_dump(mode="json")`

### 6.2. Фиксируемые события и временные метки

Все метки времени фиксируются в формате **ISO-8601 UTC** (с сохранением локального времени в логе при необходимости):
1. **Первое подключение (`first_connect`)**: при первом появлении `telegram_id` в таблице `users` записывается `first_connected_at` и добавляется запись в `user_audit_logs` и `data/bot_audit.log`. При повторных визитах `first_connected_at` не перезаписывается, обновляются только изменённые поля профиля и `last_active_at`.
2. **Подписка на дивизион / команду(ы) (`subscribe_division`, `subscribe_team`)**: фиксируется `subscribed_at`, `target_type`, `target_id`, `target_name`, а также актуальный `user_snapshot`.
3. **Отписка от дивизиона / команды(ы) (`unsubscribe_division`, `unsubscribe_team`)**: фиксируется `unsubscribed_at`, `target_type`, `target_id`, `target_name` и `user_snapshot`.

---

## 7. Критерии приёмки (Acceptance Checklist для агента-разработчика)

1. При старте без заранее созданных файлов бот создаёт папку `/data`, БД `/data/chlhl_bot.db` со всеми 7 таблицами и немедленно запускает первичный парсинг `https://chlhl.ru`.
2. Токен `BOT_TOKEN` читается исключительно из `.env`; в репозитории отсутствует захардкоженный токен.
3. Планировщик настроен на запуск в 00 минут каждого астрономического часа (`00:00`, `01:00`, ..., `23:00`).
4. Бот подсказывает пользователю названия всех дивизионов и команд через кнопки (и поиск) — ручной ввод точного имени не обязателен.
5. Подписки поддерживают множественный выбор как дивизионов, так и команд; отписка работает в один клик.
6. Из любого экрана («Будущие игры», «Прошедшие игры», «Подписки», вложенные списки) доступна кнопка возврата в главное меню (`🏠 В главное меню`).
7. Таблица `users` и журнал `user_audit_logs` + `data/bot_audit.log` содержат полный слепок полей Telegram-аккаунта, время первого подключения и хронологию всех подписок/отписок.
