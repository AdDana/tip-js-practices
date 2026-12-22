-- Демонстрация Q4/Q5 для пустой категории. Запускать БЕЗ -1: транзакция уже здесь.
BEGIN;
INSERT INTO public.categories(name) VALUES ('Временная пустая категория');

SELECT c.id, c.name, count(t.id) AS task_count,
       count(t.id) FILTER (WHERE t.completed = true) AS completed_count,
       count(t.id) FILTER (WHERE t.completed = false) AS active_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

ROLLBACK;
-- Категория исчезла, но использованное значение sequence не возвращается.
SELECT id, name FROM public.categories ORDER BY id;
