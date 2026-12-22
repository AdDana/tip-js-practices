-- Q1. Все 12 задач и название категории; порядок строк задан явно.
SELECT t.id, t.title, t.completed, t.priority, t.category_id,
       c.name AS category_name
FROM public.tasks AS t
JOIN public.categories AS c ON c.id = t.category_id
ORDER BY t.id;

-- Q2. Невыполненные high в категории 2: id 4, 34.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed = false AND priority = 'high' AND category_id = 2
ORDER BY id;

-- Q3. Фиксированный учебный поиск без учёта регистра: id 7, 16.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE title ILIKE '%ПРОВЕР%'
ORDER BY id;

-- Q4. Число задач каждой категории, включая пустые: 3, 6, 3.
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q5. Выполненные / невыполненные по категориям: 1/2, 2/4, 2/1.
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed = true) AS completed_count,
       count(t.id) FILTER (WHERE t.completed = false) AS active_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q6. Категории с четырьмя и более задачами: «Проект», 6.
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name
HAVING count(t.id) >= 4
ORDER BY c.id;

-- Q7. Имена полей API; кавычки сохраняют регистр categoryId.
SELECT id, title, completed, priority, category_id AS "categoryId"
FROM public.tasks
WHERE id = 4
ORDER BY id;

-- KR4. Все невыполненные задачи высокого приоритета по дате создания.
-- На исходных данных: id 34, 4, 13; категории не ограничиваются.
SELECT id, title, completed, priority, category_id, created_at
FROM public.tasks
WHERE completed = false AND priority = 'high'
ORDER BY created_at ASC, id ASC;
