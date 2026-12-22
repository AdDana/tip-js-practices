-- Вариант 2: выполненные задачи категории «Проект». Ожидаемые id: 16, 25.
SELECT t.id, t.title, t.completed, t.priority, t.category_id,
       c.name AS category_name
FROM public.tasks AS t
JOIN public.categories AS c ON c.id = t.category_id
WHERE t.completed = true AND c.name = 'Проект'
ORDER BY t.id;
