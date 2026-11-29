export interface DivisionItem {
  id: number;
  externalId: string;
  name: string;
  season: string;
  url: string;
}

export interface TeamItem {
  id: number;
  externalId: string;
  divisionId: number;
  name: string;
  url: string;
}

export interface GameItem {
  id: number;
  divisionId: number;
  teamId: number;
  opponentName: string;
  matchDate: string;
  matchTime: string;
  score: string | null;
  stadium: string;
  stadiumAddress: string;
  isHome: boolean;
}

export interface SqlTableColumn {
  name: string;
  type: string;
  constraints: string;
  description: string;
}

export interface SqlTableSpec {
  id: string;
  name: string;
  purpose: string;
  group: 'domain' | 'audit';
  columns: SqlTableColumn[];
  ddl: string;
}

export interface TelegramFieldSpec {
  field: string;
  source: string;
  type: string;
  description: string;
}

export const SAMPLE_DIVISIONS: DivisionItem[] = [
  { id: 1, externalId: 'div-master', name: 'Дивизион Мастер', season: '2026/2027', url: 'https://chlhl.ru/division/master' },
  { id: 2, externalId: 'div-first', name: 'Первый дивизион', season: '2026/2027', url: 'https://chlhl.ru/division/first' },
  { id: 3, externalId: 'div-second', name: 'Второй дивизион', season: '2026/2027', url: 'https://chlhl.ru/division/second' },
  { id: 4, externalId: 'div-debut', name: 'Дивизион Дебютант', season: '2026/2027', url: 'https://chlhl.ru/division/debut' },
];

export const SAMPLE_TEAMS: TeamItem[] = [
  { id: 101, externalId: 'team-ural-bears', divisionId: 1, name: 'Уральские Медведи', url: 'https://chlhl.ru/team/101' },
  { id: 102, externalId: 'team-steel-fox', divisionId: 1, name: 'Стальные Лисы ЧЛ', url: 'https://chlhl.ru/team/102' },
  { id: 103, externalId: 'team-meteor', divisionId: 1, name: 'Метеор Челябинск', url: 'https://chlhl.ru/team/103' },
  { id: 201, externalId: 'team-granit', divisionId: 2, name: 'Гранит-74', url: 'https://chlhl.ru/team/201' },
  { id: 202, externalId: 'team-molot', divisionId: 2, name: 'Молот Южный Урал', url: 'https://chlhl.ru/team/202' },
  { id: 301, externalId: 'team-iceberg', divisionId: 3, name: 'Айсберг', url: 'https://chlhl.ru/team/301' },
  { id: 302, externalId: 'team-sputnik', divisionId: 3, name: 'Спутник-ЧТЗ', url: 'https://chlhl.ru/team/302' },
  { id: 401, externalId: 'team-vector', divisionId: 4, name: 'Вектор', url: 'https://chlhl.ru/team/401' },
];

export const SAMPLE_UPCOMING_GAMES: GameItem[] = [
  {
    id: 1,
    divisionId: 1,
    teamId: 101,
    opponentName: 'Стальные Лисы ЧЛ',
    matchDate: '2026-12-03',
    matchTime: '20:30',
    score: null,
    stadium: 'ЛД «Трактор» (тренировочная арена)',
    stadiumAddress: 'г. Челябинск, ул. 250-летия Челябинска, 38',
    isHome: true,
  },
  {
    id: 2,
    divisionId: 1,
    teamId: 101,
    opponentName: 'Метеор Челябинск',
    matchDate: '2026-12-09',
    matchTime: '21:15',
    score: null,
    stadium: 'ЛДС «Юность»',
    stadiumAddress: 'г. Челябинск, Свердловский проспект, 51',
    isHome: false,
  },
  {
    id: 3,
    divisionId: 1,
    teamId: 102,
    opponentName: 'Метеор Челябинск',
    matchDate: '2026-12-05',
    matchTime: '19:45',
    score: null,
    stadium: 'ЛК «Уральская молния»',
    stadiumAddress: 'г. Челябинск, ул. Труда, 187А',
    isHome: true,
  },
  {
    id: 4,
    divisionId: 2,
    teamId: 201,
    opponentName: 'Молот Южный Урал',
    matchDate: '2026-12-04',
    matchTime: '21:00',
    score: null,
    stadium: 'ЛД «Мечел»',
    stadiumAddress: 'г. Челябинск, ул. Первого Спутника, 2',
    isHome: true,
  },
  {
    id: 5,
    divisionId: 3,
    teamId: 301,
    opponentName: 'Спутник-ЧТЗ',
    matchDate: '2026-12-06',
    matchTime: '18:30',
    score: null,
    stadium: 'СК «Торпедо»',
    stadiumAddress: 'г. Челябинск, ул. Комарова, 129',
    isHome: false,
  },
  {
    id: 6,
    divisionId: 4,
    teamId: 401,
    opponentName: 'Айсберг',
    matchDate: '2026-12-07',
    matchTime: '22:00',
    score: null,
    stadium: 'ЛДС «Юность»',
    stadiumAddress: 'г. Челябинск, Свердловский проспект, 51',
    isHome: true,
  },
];

export const SAMPLE_PAST_GAMES: GameItem[] = [
  {
    id: 10,
    divisionId: 1,
    teamId: 101,
    opponentName: 'Метеор Челябинск',
    matchDate: '2026-11-26',
    matchTime: '20:15',
    score: '4:2',
    stadium: 'ЛД «Трактор» (тренировочная арена)',
    stadiumAddress: 'г. Челябинск, ул. 250-летия Челябинска, 38',
    isHome: true,
  },
  {
    id: 11,
    divisionId: 1,
    teamId: 102,
    opponentName: 'Уральские Медведи',
    matchDate: '2026-11-21',
    matchTime: '19:30',
    score: '1:3',
    stadium: 'ЛДС «Юность»',
    stadiumAddress: 'г. Челябинск, Свердловский проспект, 51',
    isHome: true,
  },
  {
    id: 12,
    divisionId: 2,
    teamId: 201,
    opponentName: 'Молот Южный Урал',
    matchDate: '2026-11-24',
    matchTime: '21:15',
    score: '3:2 Б',
    stadium: 'ЛД «Мечел»',
    stadiumAddress: 'г. Челябинск, ул. Первого Спутника, 2',
    isHome: false,
  },
  {
    id: 13,
    divisionId: 3,
    teamId: 301,
    opponentName: 'Спутник-ЧТЗ',
    matchDate: '2026-11-22',
    matchTime: '18:00',
    score: '5:5',
    stadium: 'СК «Торпедо»',
    stadiumAddress: 'г. Челябинск, ул. Комарова, 129',
    isHome: true,
  },
  {
    id: 14,
    divisionId: 4,
    teamId: 401,
    opponentName: 'Гранит-74',
    matchDate: '2026-11-20',
    matchTime: '21:45',
    score: '2:4',
    stadium: 'ЛК «Уральская молния»',
    stadiumAddress: 'г. Челябинск, ул. Труда, 187А',
    isHome: false,
  },
];

export const SQL_TABLES: SqlTableSpec[] = [
  {
    id: 'divisions',
    name: 'divisions',
    purpose: 'Справочник дивизионов команд с сайта chlhl.ru',
    group: 'domain',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'Внутренний ID дивизиона' },
      { name: 'external_id', type: 'TEXT', constraints: 'NOT NULL UNIQUE', description: 'Slug или ID дивизиона на chlhl.ru' },
      { name: 'name', type: 'TEXT', constraints: 'NOT NULL', description: 'Отображаемое название дивизиона' },
      { name: 'season', type: 'TEXT', constraints: 'NULL', description: 'Текущий сезон (например, 2026/2027)' },
      { name: 'url', type: 'TEXT', constraints: 'NULL', description: 'URL страницы дивизиона' },
      { name: 'updated_at', type: 'TEXT', constraints: 'NOT NULL', description: 'Дата/время последнего обновления (UTC)' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS divisions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    season      TEXT,
    url         TEXT,
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);`,
  },
  {
    id: 'teams',
    name: 'teams',
    purpose: 'Команды внутри каждого дивизиона',
    group: 'domain',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'Внутренний ID команды' },
      { name: 'external_id', type: 'TEXT', constraints: 'NOT NULL UNIQUE', description: 'Slug или ID команды на chlhl.ru' },
      { name: 'division_id', type: 'INTEGER', constraints: 'NOT NULL FK -> divisions(id)', description: 'Привязка к дивизиону' },
      { name: 'name', type: 'TEXT', constraints: 'NOT NULL', description: 'Официальное название команды' },
      { name: 'url', type: 'TEXT', constraints: 'NULL', description: 'URL карточки команды' },
      { name: 'updated_at', type: 'TEXT', constraints: 'NOT NULL', description: 'Время последнего обновления' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS teams (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id TEXT NOT NULL UNIQUE,
    division_id INTEGER NOT NULL,
    name        TEXT NOT NULL,
    url         TEXT,
    updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE
);`,
  },
  {
    id: 'past_games',
    name: 'past_games',
    purpose: 'Результаты прошедших игр (день, время, счёт, соперник, стадион, адрес)',
    group: 'domain',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'ID записи' },
      { name: 'external_key', type: 'TEXT', constraints: 'NOT NULL UNIQUE', description: 'SHA-256 ключ дедупликации матча' },
      { name: 'division_id', type: 'INTEGER', constraints: 'NOT NULL FK', description: 'Дивизион матча' },
      { name: 'team_id', type: 'INTEGER', constraints: 'NOT NULL FK', description: 'Команда-участник' },
      { name: 'opponent_team_id', type: 'INTEGER', constraints: 'NULL FK', description: 'Ссылка на команду-соперника' },
      { name: 'match_date', type: 'TEXT', constraints: 'NOT NULL', description: 'День игры (YYYY-MM-DD)' },
      { name: 'match_time', type: 'TEXT', constraints: 'NOT NULL', description: 'Время игры (HH:MM)' },
      { name: 'score', type: 'TEXT', constraints: 'NOT NULL', description: 'Итоговый счёт (например, 4:2 или 3:2 ОТ)' },
      { name: 'opponent_name', type: 'TEXT', constraints: 'NOT NULL', description: 'Название соперника' },
      { name: 'stadium', type: 'TEXT', constraints: 'NOT NULL DEFAULT ""', description: 'Название стадиона' },
      { name: 'stadium_address', type: 'TEXT', constraints: 'NOT NULL DEFAULT ""', description: 'Физический адрес стадиона' },
      { name: 'is_home', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 1', description: '1 = хозяева, 0 = гости' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS past_games (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    external_key     TEXT NOT NULL UNIQUE,
    division_id      INTEGER NOT NULL,
    team_id          INTEGER NOT NULL,
    opponent_team_id INTEGER,
    match_date       TEXT NOT NULL,
    match_time       TEXT NOT NULL,
    score            TEXT NOT NULL,
    opponent_name    TEXT NOT NULL,
    stadium          TEXT NOT NULL DEFAULT '',
    stadium_address  TEXT NOT NULL DEFAULT '',
    is_home          INTEGER NOT NULL DEFAULT 1,
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (opponent_team_id) REFERENCES teams(id) ON DELETE SET NULL
);`,
  },
  {
    id: 'upcoming_games',
    name: 'upcoming_games',
    purpose: 'Предстоящие игры (день, время, счёт, соперник, стадион, адрес)',
    group: 'domain',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'ID записи' },
      { name: 'external_key', type: 'TEXT', constraints: 'NOT NULL UNIQUE', description: 'SHA-256 ключ для отслеживания переносов' },
      { name: 'division_id', type: 'INTEGER', constraints: 'NOT NULL FK', description: 'Дивизион матча' },
      { name: 'team_id', type: 'INTEGER', constraints: 'NOT NULL FK', description: 'Команда-участник' },
      { name: 'opponent_team_id', type: 'INTEGER', constraints: 'NULL FK', description: 'Ссылка на команду-соперника' },
      { name: 'match_date', type: 'TEXT', constraints: 'NOT NULL', description: 'День предстоящей игры (YYYY-MM-DD)' },
      { name: 'match_time', type: 'TEXT', constraints: 'NOT NULL', description: 'Время начала (HH:MM)' },
      { name: 'score', type: 'TEXT', constraints: 'DEFAULT NULL', description: 'Поле счёта (NULL до завершения игры)' },
      { name: 'opponent_name', type: 'TEXT', constraints: 'NOT NULL', description: 'Название соперника' },
      { name: 'stadium', type: 'TEXT', constraints: 'NOT NULL DEFAULT ""', description: 'Название стадиона' },
      { name: 'stadium_address', type: 'TEXT', constraints: 'NOT NULL DEFAULT ""', description: 'Адрес стадиона' },
      { name: 'is_home', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 1', description: '1 = хозяева, 0 = гости' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS upcoming_games (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    external_key     TEXT NOT NULL UNIQUE,
    division_id      INTEGER NOT NULL,
    team_id          INTEGER NOT NULL,
    opponent_team_id INTEGER,
    match_date       TEXT NOT NULL,
    match_time       TEXT NOT NULL,
    score            TEXT DEFAULT NULL,
    opponent_name    TEXT NOT NULL,
    stadium          TEXT NOT NULL DEFAULT '',
    stadium_address  TEXT NOT NULL DEFAULT '',
    is_home          INTEGER NOT NULL DEFAULT 1,
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (opponent_team_id) REFERENCES teams(id) ON DELETE SET NULL
);`,
  },
  {
    id: 'users',
    name: 'users',
    purpose: 'Профили пользователей Telegram (полный слепок доступных полей и время первого подключения)',
    group: 'audit',
    columns: [
      { name: 'telegram_id', type: 'INTEGER', constraints: 'PRIMARY KEY', description: 'Уникальный Telegram User ID' },
      { name: 'username', type: 'TEXT', constraints: 'NULL', description: '@username пользователя' },
      { name: 'first_name', type: 'TEXT', constraints: 'NULL', description: 'Имя в Telegram' },
      { name: 'last_name', type: 'TEXT', constraints: 'NULL', description: 'Фамилия в Telegram' },
      { name: 'full_name', type: 'TEXT', constraints: 'NULL', description: 'Полное имя (first + last)' },
      { name: 'language_code', type: 'TEXT', constraints: 'NULL', description: 'Код языка клиента (IETF)' },
      { name: 'is_premium', type: 'INTEGER', constraints: 'NULL', description: 'Наличие Telegram Premium' },
      { name: 'is_bot', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 0', description: 'Флаг бота' },
      { name: 'chat_id', type: 'INTEGER', constraints: 'NULL', description: 'ID чата для уведомлений' },
      { name: 'chat_type', type: 'TEXT', constraints: 'NULL', description: 'private / group / supergroup' },
      { name: 'raw_user_json', type: 'TEXT', constraints: 'NOT NULL', description: 'Полный JSON-дамп объекта User' },
      { name: 'first_connected_at', type: 'TEXT', constraints: 'NOT NULL', description: 'ISO-8601 время первого подключения' },
      { name: 'last_active_at', type: 'TEXT', constraints: 'NOT NULL', description: 'ISO-8601 время последней активности' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS users (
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
    raw_user_json               TEXT NOT NULL,
    first_connected_at          TEXT NOT NULL,
    last_active_at              TEXT NOT NULL
);`,
  },
  {
    id: 'subscriptions',
    name: 'subscriptions',
    purpose: 'Подписки пользователя на один или несколько дивизионов и команд',
    group: 'audit',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'ID подписки' },
      { name: 'telegram_id', type: 'INTEGER', constraints: 'NOT NULL FK -> users(telegram_id)', description: 'Пользователь' },
      { name: 'target_type', type: 'TEXT', constraints: "CHECK (target_type IN ('division', 'team'))", description: 'Тип объекта подписки' },
      { name: 'target_id', type: 'INTEGER', constraints: 'NOT NULL', description: 'ID дивизиона или команды' },
      { name: 'is_active', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 1', description: '1 = активна, 0 = отписан' },
      { name: 'subscribed_at', type: 'TEXT', constraints: 'NOT NULL', description: 'Время последней подписки' },
      { name: 'unsubscribed_at', type: 'TEXT', constraints: 'NULL', description: 'Время последней отписки' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS subscriptions (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id     INTEGER NOT NULL,
    target_type     TEXT NOT NULL CHECK (target_type IN ('division', 'team')),
    target_id       INTEGER NOT NULL,
    is_active       INTEGER NOT NULL DEFAULT 1,
    subscribed_at   TEXT NOT NULL,
    unsubscribed_at TEXT,
    UNIQUE (telegram_id, target_type, target_id),
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
);`,
  },
  {
    id: 'user_audit_logs',
    name: 'user_audit_logs',
    purpose: 'Хронологический аудит: первое подключение, подписки и отписки с временем и снимком аккаунта',
    group: 'audit',
    columns: [
      { name: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY AUTOINCREMENT', description: 'ID события' },
      { name: 'telegram_id', type: 'INTEGER', constraints: 'NOT NULL FK', description: 'Telegram ID аккаунта' },
      { name: 'event_type', type: 'TEXT', constraints: 'NOT NULL CHECK (...)', description: 'first_connect | subscribe_division | unsubscribe_division | subscribe_team | unsubscribe_team' },
      { name: 'target_type', type: 'TEXT', constraints: 'NULL', description: 'division | team | NULL' },
      { name: 'target_id', type: 'INTEGER', constraints: 'NULL', description: 'ID дивизиона или команды' },
      { name: 'target_name', type: 'TEXT', constraints: 'NULL', description: 'Человекочитаемое имя объекта' },
      { name: 'event_at', type: 'TEXT', constraints: 'NOT NULL', description: 'ISO-8601 UTC время события' },
      { name: 'user_snapshot', type: 'TEXT', constraints: 'NOT NULL', description: 'JSON всех полей User на момент события' },
    ],
    ddl: `CREATE TABLE IF NOT EXISTS user_audit_logs (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id   INTEGER NOT NULL,
    event_type    TEXT NOT NULL CHECK (
                      event_type IN (
                          'first_connect',
                          'subscribe_division',
                          'unsubscribe_division',
                          'subscribe_team',
                          'unsubscribe_team'
                      )
                  ),
    target_type   TEXT,
    target_id     INTEGER,
    target_name   TEXT,
    event_at      TEXT NOT NULL,
    user_snapshot TEXT NOT NULL,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
);`,
  },
];

export const TELEGRAM_USER_FIELDS: TelegramFieldSpec[] = [
  { field: 'id', source: 'event.from_user.id', type: 'int', description: 'Уникальный числовой идентификатор аккаунта Telegram' },
  { field: 'username', source: 'event.from_user.username', type: 'str | None', description: 'Публичный @username (если установлен)' },
  { field: 'first_name', source: 'event.from_user.first_name', type: 'str', description: 'Имя пользователя' },
  { field: 'last_name', source: 'event.from_user.last_name', type: 'str | None', description: 'Фамилия (если указана)' },
  { field: 'full_name', source: 'event.from_user.full_name', type: 'str', description: 'Объединённое имя и фамилия' },
  { field: 'language_code', source: 'event.from_user.language_code', type: 'str | None', description: 'Язык интерфейса Telegram (ru, en и т.д.)' },
  { field: 'is_premium', source: 'event.from_user.is_premium', type: 'bool | None', description: 'Статус Telegram Premium' },
  { field: 'is_bot', source: 'event.from_user.is_bot', type: 'bool', description: 'Признак бота' },
  { field: 'added_to_attachment_menu', source: 'event.from_user.added_to_attachment_menu', type: 'bool | None', description: 'Добавлен ли бот в меню вложений' },
  { field: 'chat_id / chat_type', source: 'message.chat', type: 'int / str', description: 'Идентификатор и тип чата для отправки уведомлений' },
  { field: 'raw_user_json', source: 'user.model_dump(mode="json")', type: 'JSON text', description: 'Полный необработанный слепок всех полей User API' },
];

export const FULL_SPEC_MARKDOWN = `# Техническая спецификация Telegram-бота ЧЛХЛ (\`https://chlhl.ru\`)

> **Назначение документа**: Формальная инженерная спецификация, достаточная для независимой разработки и воспроизведения Telegram-бота любым ИИ-агентом или разработчиком на Python.

---

## 1. Общие требования и технологический стек

- **Язык и версия**: Python \`3.11+\`
- **Telegram Bot Framework**: \`aiogram >= 3.13\` (асинхронный, нативный \`Router\`, \`FSMContext\`, \`InlineKeyboardBuilder\`, \`CallbackData\` фабрики)
- **Конфигурация и секреты**: \`python-dotenv\` — токен \`BOT_TOKEN\` загружается строго из файла \`.env\` в корне проекта (\`os.getenv("BOT_TOKEN")\`). При отсутствии или пустом значении бот обязан завершать запуск с понятной ошибкой логирования.
- **База данных**: SQLite (\`aiosqlite\` + встроенный \`sqlite3\` / миграционный инициализатор при старте). Файл БД хранится строго в отдельной директории \`/data\` (по умолчанию \`./data/chlhl_bot.db\`). Директория \`/data\` создаётся автоматически (\`Path("data").mkdir(parents=True, exist_ok=True)\`), если отсутствует.
- **Парсинг сайта**: \`playwright\` (headless Chromium) + \`beautifulsoup4\` + \`lxml\` (и \`httpx\` для вспомогательных запросов).
  - **Критическое техническое замечание по \`https://chlhl.ru\`**: сайт защищён **SafeLine WAF** с JS-проверкой (\`SafeLineChallenge\`), поэтому обычные HTTP-запросы (\`requests\`/\`httpx\` без cookies браузера) получают HTTP \`403\` / страницу дешифровки WAF. Парсер обязан либо выполнять загрузку страниц через headless Chromium (\`playwright\`), либо получать валидные session/WAF-cookies через браузерный контекст и переиспользовать их.
- **Планировщик задач**: \`APScheduler >= 3.10\` (\`AsyncIOScheduler\`) с часовым поясом лиги (\`TIMEZONE=Asia/Yekaterinburg\`, UTC+5 для Челябинска).
- **Логирование**: стандартный \`logging\` + \`RotatingFileHandler\` + таблица аудита в SQLite.

### 1.1. Структура проекта

\`\`\`text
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
\`\`\`

### 1.2. Переменные окружения (\`.env.example\`)

\`\`\`dotenv
BOT_TOKEN=1234567890:AAF_your_telegram_bot_token_here
DB_PATH=data/chlhl_bot.db
AUDIT_LOG_PATH=data/bot_audit.log
BASE_URL=https://chlhl.ru
TIMEZONE=Asia/Yekaterinburg
SCRAPE_TIMEOUT_MS=30000
SCRAPE_HEADLESS=true
\`\`\`

---

## 2. Спецификация парсера сайта \`https://chlhl.ru\`

Источник данных: **ЧЛХЛ (Челябинская любительская хоккейная лига)** — \`https://chlhl.ru\`.

### 2.1. Контракт извлечения данных

1. **Дивизионы (\`divisions\`)**: \`external_id\`, \`name\`, \`season\`, \`url\`.
2. **Команды (\`teams\`)**: \`external_id\`, \`division_id\`, \`name\`, \`url\`.
3. **Будущие игры (\`upcoming_games\`)**: \`match_date\` (день), \`match_time\` (время), \`score\` (NULL), \`opponent_name\` (соперник), \`opponent_team_id\`, \`stadium\` (стадион), \`stadium_address\` (адрес стадиона), \`is_home\`.
4. **Прошедшие игры (\`past_games\`)**: \`match_date\` (день), \`match_time\` (время), \`score\` (счёт), \`opponent_name\` (соперник), \`opponent_team_id\`, \`stadium\` (стадион), \`stadium_address\` (адрес стадиона), \`is_home\`.

### 2.2. Обработка адресов стадионов и устойчивость к SafeLine WAF

- Словарь \`stadium_name -> stadium_address\` кэшируется со страниц арен и карточек матчей сайта \`chlhl.ru\`.
- Для прохождения SafeLine WAF (\`SafeLineChallenge\`) используется единый браузерный контекст Playwright (headless Chromium) с 3 повторами (\`2s\`, \`5s\`, \`10s\`) и таймаутом 30s.
- При сбое парсинга существующие данные в SQLite не удаляются.

---

## 3. Схема базы данных SQLite (\`/data/chlhl_bot.db\`)

Рекомендуемые PRAGMA при каждом подключении: \`PRAGMA foreign_keys = ON;\` и \`PRAGMA journal_mode = WAL;\`.

\`\`\`sql
${SQL_TABLES.map((t) => t.ddl).join('\n\n')}

CREATE INDEX IF NOT EXISTS idx_teams_division ON teams(division_id);
CREATE INDEX IF NOT EXISTS idx_upcoming_team_date ON upcoming_games(team_id, match_date, match_time);
CREATE INDEX IF NOT EXISTS idx_upcoming_div_date ON upcoming_games(division_id, match_date, match_time);
CREATE INDEX IF NOT EXISTS idx_past_team_date ON past_games(team_id, match_date DESC);
CREATE INDEX IF NOT EXISTS idx_past_div_date ON past_games(division_id, match_date DESC);
CREATE INDEX IF NOT EXISTS idx_subs_active ON subscriptions(target_type, target_id, is_active);
CREATE INDEX IF NOT EXISTS idx_audit_user_time ON user_audit_logs(telegram_id, event_at DESC);
\`\`\`

---

## 4. UX-сценарии и навигация

- **Главное меню**: «📅 Будущие игры», «🏒 Прошедшие игры», «🔔 Подписки».
- **Разделы игр**: просмотр «По дивизионам» и «По командам».
- **Подсказки названий**: пользователь всегда выбирает дивизион и команду из интерактивных списков Inline-кнопок (или фильтрует подсказки текстом). Знать точное название заранее не требуется.
- **Мультиподписки**: переключатели \`✅ / ⬜\` для выбора одного или нескольких дивизионов и одной или нескольких команд.
- **Возврат в главное меню**: на каждом экране («Будущие игры», «Прошедшие игры», «Подписки», вложенные списки) присутствует кнопка \`🏠 В главное меню\`.

---

## 5. Расписание обновлений и уведомления

- **При старте**: немедленный запуск \`await sync_league_data(bot, db, is_startup=True)\`.
- **Раз в астрономический час**: \`APScheduler\` с \`CronTrigger(minute=0, timezone=TIMEZONE)\` (\`00:00, 01:00, 02:00, ..., 23:00\`).
- **Дедупликация рассылки**: если пользователь подписан и на дивизион, и на команду внутри него, он получает ровно одно уведомление на изменение матча.

---

## 6. Логирование аккаунтов и аудит действий

- Из \`event.from_user\` и \`chat\` извлекаются все доступные поля (\`id\`, \`is_bot\`, \`first_name\`, \`last_name\`, \`full_name\`, \`username\`, \`language_code\`, \`is_premium\`, \`added_to_attachment_menu\`, \`chat_id\`, \`chat_type\`, \`raw_user_json\`).
- Фиксируется \`first_connected_at\` (не перезаписывается при повторных визитах), а также каждое событие \`subscribe_division\`, \`unsubscribe_division\`, \`subscribe_team\`, \`unsubscribe_team\` с точным ISO-8601 временем в \`user_audit_logs\` и \`data/bot_audit.log\`.

---

## 7. Критерии приёмки

1. При старте автоматически создаётся папка \`/data\` и БД \`/data/chlhl_bot.db\` со всеми 7 таблицами, и сразу выполняется первичный парсинг \`https://chlhl.ru\`.
2. \`BOT_TOKEN\` загружается исключительно из \`.env\`.
3. Планировщик срабатывает в 00 минут каждого астрономического часа.
4. Дивизионы и команды выбираются по подсказкам кнопок/поиска.
5. Подписки поддерживают множественный выбор дивизионов и команд.
6. На каждом экране есть кнопка возврата в Главное меню.
7. Все поля Telegram-аккаунта, время первого подключения и хронология подписок/отписок сохраняются в БД и логе.`;
