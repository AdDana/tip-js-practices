Из корня tip-js-practices, **только если .env ещё нет**:

```powershell
Copy-Item .env.example .env
```

```powershell
docker compose -f compose.test.yaml up -d
docker compose -f compose.test.yaml ps
```

 Подготовка ПР13

Из корня проекта:

```powershell
cd practice-13
npm ci
Copy-Item .env.example .env
```

Copy-Item выполняй только при отсутствии своего .env. В practice-13/.env укажи:

```dotenv
DATABASE_URL=postgresql://tip_app:ТВОЙ_ПАРОЛЬ@127.0.0.1:5433/tip_tasks_test
ALLOW_TEST_DB_RESET=true
ENABLE_DEBUG_RESET=false
```

Если таблицы уже созданы ранее и команда сообщает об этом, повторять подготовку не нужно. Переходи к проверкам; `npm run test:db` восстановит стандартный учебный набор.

Скриншот 1 — реальный ROLLBACK

Терминал должен находиться в **practice-13**:

```powershell
npm run demo:transaction
```

На одном скриншоте покажи команду и следующие строки вывода:

- BEGIN и исходное название задачи;
- временное изменение внутри транзакции;
- принудительную ошибку 23503;
- ROLLBACK и восстановленное исходное название;
- подтверждение полного равенства исходной и итоговой строки.

Причина ошибки специально задана: category_id = 0 не существует, поэтому нарушается внешний ключ. Откатывается и первая успешная операция — переименование задачи. Завершение демонстрации с кодом 0 означает, что ожидаемая ошибка и последующий откат проверены.

Это **терминал VS Code**, не Console браузера. Адреса 5173/5174 для этого задания не нужны.

## 5. Скриншот 2 — HTTP и настоящая база

В том же терминале practice-13:

```powershell
npm run test:db:api
```

Покажи название проверки **HTTP → Express → настоящий PostgreSQL**, успешный результат, `pass 1`, `fail 0` и диагностическую строку с POST 201, PATCH 200, DELETE 204.

Тест сам запускает HTTP-сервер на свободном порту, посылает настоящий запрос и независимо проверяет SQL-строку. Ничего вводить в браузерную консоль не требуется.

Полный набор ПР13 дополнительно проверяется так:

```powershell
npm run quality
npm run test:db
```

Первая команда выполняет 42 локальных теста и проверки оформления; вторая — 2 теста на настоящей БД. Это разные уровни, их числа не нужно смешивать.

## 6. ПР14 и контейнерный запуск

Останови ранее запущенные API на порту 5505 через Ctrl+C. Учебный контейнер БД на 5433 можно оставить работающим.

Из practice-13:

Копирование .env.example выполняй только при отсутствии собственного practice-14/.env — иначе перезапишешь уже введённые параметры.

```powershell
cd ../practice-14
npm ci
Copy-Item .env.example .env
```

В practice-14/.env замени оба CHANGE_ME:

- в DATABASE_URL — пароль корневого тестового PostgreSQL, порт 5433, база tip_pr14_test;
- в POSTGRES_PASSWORD — локальный пароль контейнерной БД приложения. Для учебного запуска можно использовать тот же случайный пароль.

Оставь ENABLE_DEBUG_RESET=false. Для локальных тестов ALLOW_TEST_DB_RESET=true относится только к базе tip_pr14_test; контейнерное приложение использует другую БД tip_tasks и не получает этот флаг.

Проверка кода и базы ПР14:

```powershell
npm run release:check
```

Релизная проверка работает только с отдельной базой *_test. Она не запускает Docker и не заменяет следующий шаг.

Запуск двух контейнеров приложения:

```powershell
docker compose up --build -d
docker compose ps
```

Если порт занят, останови лишний API. Не запускай несколько серверов разных практик на 5505 одновременно.
Не публикуй вывод `docker compose config`: в нём раскрываются значения паролей.

## 7. Скриншот 3 — оба контейнера работают

В practice-14 выполни:

```powershell
docker ps
```

На скриншоте должны быть контейнер **api** и контейнер **db** данного Compose-проекта, их образы, состояние **Up** и по возможности **healthy**. Одного файла Dockerfile или текста команды недостаточно — должны быть реальные работающие контейнеры.

Дополнительно проверь запущенный API:

```powershell
npm run smoke
```

Ожидается сообщение об успешной smoke-проверке. Если команда упала, этот результат нельзя отмечать как успешный.

## 8. Скриншот 4 — health и JSON-лог одного запроса

В терминале practice-14 выполни последовательно:

```powershell
Invoke-RestMethod http://localhost:5505/api/health | ConvertTo-Json -Depth 5
docker compose logs --tail=5 api
```

На одном скриншоте покажи:

- JSON-ответ: внутри data есть status = ok, database = connected, uptime и memory;
- запись контейнерного лога с event = http_request, path = /api/health, status = 200, requestId и durationMs.

Если всё не помещается, увеличь высоту терминала или расположи рядом два терминала. Не уменьшай шрифт до нечитаемого размера. В macOS/Linux вместо Invoke-RestMethod можно использовать `curl -s http://localhost:5505/api/health`.

Health нужен оркестратору, чтобы отличать живой процесс от готового обслуживать запросы. `/health/live` не обращается к БД, `/health/ready` проверяет её и при отказе возвращает 503. Вариант 2 — `/health/version`.

## 9. Вставка в Word и безопасная остановка

В Windows нажми **Win+Shift+S**, выдели нужное окно и вставь изображение в соответствующее место документа КР5. Удали серую строку «ВСТАВИТЬ СКРИНШОТ…», но сохрани подпись и код листинга. Нужно **ровно четыре собственных читаемых скриншота**, по одному на задание.

Остановка приложения из practice-14:

```powershell
docker compose down
```

Остановка отдельной тестовой БД из корня проекта:

```powershell
cd ..
docker compose -f compose.test.yaml down
```

Обычная остановка сохраняет volume и данные. **Не добавляй -v**, если не намерен безвозвратно удалить учебные базы.

## 10. Остальные практики и Git

ПР10: в practice-10 выполни npm ci, npm test, npm start. Для интерфейса в другом терминале запусти только Vite из practice-08 через npm run dev; старый npm run api запускать одновременно нельзя.

ПР11/12: их README также описывают альтернативу — установленный отдельно PostgreSQL. При использовании корневого Compose установку PostgreSQL и создание роли/базы из этих README пропусти: нужные базы уже созданы контейнером. С компьютера порт равен 5433, внутри контейнера используется штатный psql.

Подготовка **новой пустой базы ПР11**, команды из корня проекта:

```powershell
docker compose -f compose.test.yaml exec -T db psql -X -U tip_app -d tip_pr11_test -v ON_ERROR_STOP=1 -1 -f /practice-11/sql/01_schema.sql
docker compose -f compose.test.yaml exec -T db psql -X -U tip_app -d tip_pr11_test -v ON_ERROR_STOP=1 -1 -f /practice-11/sql/02_seed.sql
docker compose -f compose.test.yaml exec -T db psql -X -U tip_app -d tip_pr11_test -v ON_ERROR_STOP=1 -f /practice-11/checks/schema.check.sql
```

Подготовка **новой пустой базы ПР12**:

```powershell
docker compose -f compose.test.yaml exec -T db psql -X -U tip_app -d tip_pr12_test -v ON_ERROR_STOP=1 -1 -f /practice-11/sql/01_schema.sql
docker compose -f compose.test.yaml exec -T db psql -X -U tip_app -d tip_pr12_test -v ON_ERROR_STOP=1 -1 -f /practice-11/sql/02_seed.sql
```

Это не опечатка в пути: schema и seed ПР11/ПР12 побайтово одинаковы, поэтому используются смонтированные в контейнер файлы ПР11. Не повторяй CREATE TABLE/INSERT seed поверх уже подготовленных таблиц.
В practice-12/.env укажи свой пароль, хост 127.0.0.1, порт 5433 и базу tip_pr12_test. Затем из practice-12 выполни npm ci и npm test. Секреты из .env не копируются в отчёт.

В свой Git-репозиторий переноси новые папки practice-10 … practice-14, корневую .github, compose.test.yaml, docker, .env.example, .gitignore и инструкции. Если свой .gitignore уже есть, объедини правила, сохранив прежние. Не копируй поверх имеющейся папки .git. Перед коммитом проверь `git status --short` и состав добавленных файлов. В Git не должны попасть .env, node_modules, coverage, дампы или Docker volume.

Commit/tag и push выполняй после собственных успешных проверок. Workflow автоматически запускается после push; его статус нужно посмотреть в Actions, а не считать зелёным заранее. В этом комплекте публикация в GitHub не выполнялась.
