# Отчёт по контрольной работе № 5

**Тема:** Транзакции, интеграционное тестирование, контейнеризация и мониторинг приложения

## 1. Автор и окружение

**Имя:** Аннинкова Дана  
**Группа:** ЭФБО-06-25  
**Вариант:** 2  
**Основа работы:** практические работы 13–14  
**Технологии:** Node.js 24.x, Express, PostgreSQL 18, Docker Compose v2, GitHub Actions

## 2. Содержание работы

1. Транзакция с намеренным нарушением внешнего ключа и проверкой отката всех изменений через `ROLLBACK`.
2. Интеграционный тест полного CRUD: настоящие HTTP-запросы к Express и независимая проверка строк PostgreSQL.
3. Сборка Docker-образа приложения и совместный запуск сервисов `api` и `db` через Compose.
4. Проверка состояния приложения, структурированные JSON-логи запросов и конфигурация автоматических проверок GitHub Actions.

## 3. Структура проекта

| Путь | Назначение |
| --- | --- |
| `practice-13/examples/transaction.sql` | Пример транзакции и отката |
| `practice-13/tests/database/api-postgres.test.js` | Сквозная проверка HTTP и PostgreSQL |
| `practice-14/Dockerfile`, `practice-14/compose.yaml` | Сборка и запуск контейнеров приложения |
| `practice-14/src/health.js`, `practice-14/src/routes.js`, `practice-14/src/logger.js` | Healthcheck и JSON-логирование |
| `.github/workflows/quality.yml` | Проверки качества, тесты БД и сборка Docker-образа |
| `compose.test.yaml` | Отдельная PostgreSQL для локальных тестов |

## 4. Запуск

README размещается в корне проекта рядом с папками `practice-13` и `practice-14`. Команды приведены для PowerShell; Docker Desktop или Docker Engine должен работать.

Создай локальные `.env` по соответствующим `.env.example`, не перезаписывая уже настроенные файлы. Значения `CHANGE_ME` замени своими случайными паролями из латинских букв и цифр.

- Корневой `.env`: `KR5_DB_PASSWORD` — пароль отдельной тестовой PostgreSQL. Подключение с компьютера: `127.0.0.1:5433`, пользователь `tip_app`.
- `practice-13/.env`: `DATABASE_URL=postgresql://tip_app:YOUR_PASSWORD@127.0.0.1:5433/tip_tasks_test`, `ALLOW_TEST_DB_RESET=true`, `ENABLE_DEBUG_RESET=false`. Здесь `YOUR_PASSWORD` заменяется корневым паролем.
- `practice-14/.env`: `POSTGRES_DB=tip_tasks`, `POSTGRES_USER=tip_app`, собственный `POSTGRES_PASSWORD`, `API_PORT=5505`, `ENABLE_DEBUG_RESET=false`. Эти параметры используются контейнерами приложения.

### Практика 13

Из корня репозитория запусти тестовую PostgreSQL и дождись состояния `healthy`:

```powershell
docker compose -f compose.test.yaml up -d
docker compose -f compose.test.yaml ps
```

Затем из корня репозитория:

```powershell
cd practice-13
npm ci
npm run db:prepare
npm run demo:transaction
npm run test:db:api
```

`db:prepare` выполняется один раз для новой пустой `tip_tasks_test`. В демонстрации ошибка `23503` намеренная: после неё проверяется `ROLLBACK`. Тест API сам запускает HTTP-сервер и восстанавливает учебные данные, поэтому ему нельзя указывать рабочую базу.

### Практика 14

В новом терминале из корня репозитория, при свободном порте `5505`:

```powershell
cd practice-14
npm ci
docker compose up --build -d
docker compose ps
```

После готовности контейнеров выполни `npm run smoke` из `practice-14`. API: `http://127.0.0.1:5505/api/tasks`. Healthcheck: `http://127.0.0.1:5505/api/health`; ответ содержит `status`, состояние БД, `uptime` и `memory` внутри `data`.

Просмотр журнала из `practice-14`:

```powershell
docker compose logs --tail=20 api
```

Для полной локальной проверки ПР14 укажи в её `.env` `DATABASE_URL=postgresql://tip_app:YOUR_PASSWORD@127.0.0.1:5433/tip_pr14_test` и `ALLOW_TEST_DB_RESET=true`, затем выполни `npm run release:check`. Здесь `YOUR_PASSWORD` — пароль корневой тестовой PostgreSQL. Эта команда использует отдельную учебную базу и сбрасывает её строки; она не заменяет контейнерный запуск.

В GitHub Actions предусмотрены проверки при `push` и `pull_request`. Фактический результат выполнения workflow проверяется во вкладке Actions репозитория.

Остановка приложения: `docker compose down` из `practice-14`. Остановка тестовой PostgreSQL: `docker compose -f compose.test.yaml down` из корня. Без `-v` тома сохраняются.

Не добавляй в Git файлы `.env`, `node_modules` и дампы баз. При существующем Docker-томе изменение пароля в `.env` само по себе не меняет пароль PostgreSQL.
