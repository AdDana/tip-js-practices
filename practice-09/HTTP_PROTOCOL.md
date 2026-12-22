# Фактический HTTP-протокол ПР9

Проверен настоящий процесс `node src/server.js 5519`. Запросы выполнены из терминала средствами `fetch` Node.js. Это не снимки браузерного DevTools. Все запросы относятся к исходным данным.

## GET /api/health

URL: `http://127.0.0.1:5519/api/health`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": {
    "status": "ok"
  }
}
```

## GET /api/categories

URL: `http://127.0.0.1:5519/api/categories`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Учёба"
    },
    {
      "id": 2,
      "name": "Проект"
    },
    {
      "id": 3,
      "name": "Организация"
    }
  ],
  "meta": {
    "total": 3
  }
}
```

## GET /api/tasks

URL: `http://127.0.0.1:5519/api/tasks`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": [
    {
      "id": 1,
      "title": "Изучить функции",
      "completed": true,
      "priority": "medium",
      "categoryId": 1
    },
    {
      "id": 4,
      "title": "Подготовить модель задач",
      "completed": false,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 7,
      "title": "Проверить методы массивов",
      "completed": false,
      "priority": "low",
      "categoryId": 1
    },
    {
      "id": 10,
      "title": "Оформить README",
      "completed": true,
      "priority": "medium",
      "categoryId": 3
    },
    {
      "id": 13,
      "title": "Разобрать Promise",
      "completed": false,
      "priority": "high",
      "categoryId": 1
    },
    {
      "id": 16,
      "title": "Проверить учебный API",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 19,
      "title": "Описать контракт запросов",
      "completed": false,
      "priority": "medium",
      "categoryId": 3
    },
    {
      "id": 22,
      "title": "Подготовить демонстрацию",
      "completed": false,
      "priority": "low",
      "categoryId": 2
    },
    {
      "id": 25,
      "title": "Исправить обработку ошибок",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 28,
      "title": "Добавить фильтры API",
      "completed": false,
      "priority": "medium",
      "categoryId": 2
    },
    {
      "id": 31,
      "title": "Сверить отчёт",
      "completed": true,
      "priority": "low",
      "categoryId": 3
    },
    {
      "id": 34,
      "title": "Провести рефакторинг клиента",
      "completed": false,
      "priority": "high",
      "categoryId": 2
    }
  ],
  "meta": {
    "total": 12,
    "filters": {
      "completed": null,
      "priority": null,
      "categoryId": null,
      "q": ""
    }
  }
}
```

## GET /api/tasks?completed=true

URL: `http://127.0.0.1:5519/api/tasks?completed=true`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": [
    {
      "id": 1,
      "title": "Изучить функции",
      "completed": true,
      "priority": "medium",
      "categoryId": 1
    },
    {
      "id": 10,
      "title": "Оформить README",
      "completed": true,
      "priority": "medium",
      "categoryId": 3
    },
    {
      "id": 16,
      "title": "Проверить учебный API",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 25,
      "title": "Исправить обработку ошибок",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 31,
      "title": "Сверить отчёт",
      "completed": true,
      "priority": "low",
      "categoryId": 3
    }
  ],
  "meta": {
    "total": 5,
    "filters": {
      "completed": true,
      "priority": null,
      "categoryId": null,
      "q": ""
    }
  }
}
```

## GET /api/tasks?completed=True

URL: `http://127.0.0.1:5519/api/tasks?completed=True`

Ожидался статус 400, получен **400**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "completed должен быть true или false."
  }
}
```

## GET /api/tasks/1

URL: `http://127.0.0.1:5519/api/tasks/1`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": {
    "id": 1,
    "title": "Изучить функции",
    "completed": true,
    "priority": "medium",
    "categoryId": 1
  }
}
```

## GET /api/tasks/2

URL: `http://127.0.0.1:5519/api/tasks/2`

Ожидался статус 404, получен **404**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "TASK_NOT_FOUND",
    "message": "Задача не найдена.",
    "details": {
      "id": 2
    }
  }
}
```

## GET /api/tasks?q=нет-таких-задач-xyz

URL: `http://127.0.0.1:5519/api/tasks?q=нет-таких-задач-xyz`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": [],
  "meta": {
    "total": 0,
    "filters": {
      "completed": null,
      "priority": null,
      "categoryId": null,
      "q": "нет-таких-задач-xyz"
    }
  }
}
```

## GET /api/tasks/4

URL: `http://127.0.0.1:5519/api/tasks/4`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": {
    "id": 4,
    "title": "Подготовить модель задач",
    "completed": false,
    "priority": "high",
    "categoryId": 2
  }
}
```

## GET /api/tasks/4abc

URL: `http://127.0.0.1:5519/api/tasks/4abc`

Ожидался статус 400, получен **400**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "INVALID_ID",
    "message": "Некорректный идентификатор задачи."
  }
}
```

## GET /api/tasks?sort=id

URL: `http://127.0.0.1:5519/api/tasks?sort=id`

Ожидался статус 400, получен **400**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "Неизвестный параметр: sort."
  }
}
```

## GET /api/tasks?q=a&q=b

URL: `http://127.0.0.1:5519/api/tasks?q=a&q=b`

Ожидался статус 400, получен **400**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "Параметр q не должен повторяться."
  }
}
```

## POST /api/tasks

URL: `http://127.0.0.1:5519/api/tasks`

Ожидался статус 405, получен **405**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
allow: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "METHOD_NOT_ALLOWED",
    "message": "Разрешены только GET, HEAD и OPTIONS."
  }
}
```

## GET /api/tasks

URL: `http://127.0.0.1:5519/api/tasks`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "data": [
    {
      "id": 1,
      "title": "Изучить функции",
      "completed": true,
      "priority": "medium",
      "categoryId": 1
    },
    {
      "id": 4,
      "title": "Подготовить модель задач",
      "completed": false,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 7,
      "title": "Проверить методы массивов",
      "completed": false,
      "priority": "low",
      "categoryId": 1
    },
    {
      "id": 10,
      "title": "Оформить README",
      "completed": true,
      "priority": "medium",
      "categoryId": 3
    },
    {
      "id": 13,
      "title": "Разобрать Promise",
      "completed": false,
      "priority": "high",
      "categoryId": 1
    },
    {
      "id": 16,
      "title": "Проверить учебный API",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 19,
      "title": "Описать контракт запросов",
      "completed": false,
      "priority": "medium",
      "categoryId": 3
    },
    {
      "id": 22,
      "title": "Подготовить демонстрацию",
      "completed": false,
      "priority": "low",
      "categoryId": 2
    },
    {
      "id": 25,
      "title": "Исправить обработку ошибок",
      "completed": true,
      "priority": "high",
      "categoryId": 2
    },
    {
      "id": 28,
      "title": "Добавить фильтры API",
      "completed": false,
      "priority": "medium",
      "categoryId": 2
    },
    {
      "id": 31,
      "title": "Сверить отчёт",
      "completed": true,
      "priority": "low",
      "categoryId": 3
    },
    {
      "id": 34,
      "title": "Провести рефакторинг клиента",
      "completed": false,
      "priority": "high",
      "categoryId": 2
    }
  ],
  "meta": {
    "total": 12,
    "filters": {
      "completed": null,
      "priority": null,
      "categoryId": null,
      "q": ""
    }
  }
}
```

## GET /api/missing

URL: `http://127.0.0.1:5519/api/missing`

Ожидался статус 404, получен **404**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

```json
{
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "Маршрут не найден."
  }
}
```

## HEAD /api/tasks

URL: `http://127.0.0.1:5519/api/tasks`

Ожидался статус 200, получен **200**.

```http
content-type: application/json; charset=utf-8
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

Тело отсутствует.

## OPTIONS /api/tasks

URL: `http://127.0.0.1:5519/api/tasks`

Ожидался статус 204, получен **204**.

```http
cache-control: no-store
access-control-allow-origin: *
access-control-allow-methods: GET, HEAD, OPTIONS
```

Тело отсутствует.

## Перезапуск

Первый процесс остановлен, затем `node src/server.js 5519` запущен повторно. GET http://127.0.0.1:5519/api/tasks вернул 200 и исходные 12 задач.
