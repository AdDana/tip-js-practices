-- Только для пустых таблиц после 01_schema.sql. Все INSERT выполняются одной транзакцией.
INSERT INTO public.categories (id, name) VALUES
(1, 'Учёба'),
(2, 'Проект'),
(3, 'Организация');

-- Фиксированные даты позволяют отличить ORDER BY created_at от ORDER BY id.
INSERT INTO public.tasks (id, title, completed, priority, category_id, created_at) VALUES
(1, 'Изучить функции', true, 'medium', 1, '2025-01-04T09:00:00Z'),
(4, 'Подготовить модель задач', false, 'high', 2, '2025-01-02T09:00:00Z'),
(7, 'Проверить методы массивов', false, 'low', 1, '2025-01-05T09:00:00Z'),
(10, 'Оформить README', true, 'medium', 3, '2025-01-06T09:00:00Z'),
(13, 'Разобрать Promise', false, 'high', 1, '2025-01-03T09:00:00Z'),
(16, 'Проверить учебный API', true, 'high', 2, '2025-01-07T09:00:00Z'),
(19, 'Описать контракт запросов', false, 'medium', 3, '2025-01-08T09:00:00Z'),
(22, 'Подготовить демонстрацию', false, 'low', 2, '2025-01-09T09:00:00Z'),
(25, 'Исправить обработку ошибок', true, 'high', 2, '2025-01-10T09:00:00Z'),
(28, 'Добавить фильтры API', false, 'medium', 2, '2025-01-11T09:00:00Z'),
(31, 'Сверить отчёт', true, 'low', 3, '2025-01-12T09:00:00Z'),
(34, 'Провести рефакторинг клиента', false, 'high', 2, '2025-01-01T09:00:00Z');

-- Явные id в INSERT не продвигают identity автоматически.
-- Максимумы получаем из фактических строк, а не задаём вручную.
SELECT setval(
  pg_get_serial_sequence('public.categories', 'id'),
  (SELECT max(id) FROM public.categories),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.tasks', 'id'),
  (SELECT max(id) FROM public.tasks),
  true
);
