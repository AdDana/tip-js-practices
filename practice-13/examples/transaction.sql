-- КР5, задание 1. Только отдельная учебная база с seed ПР13.
-- В psql ожидаемая ошибка не должна прерывать выполнение перед ROLLBACK.
-- Автоматическая проверка того же сценария: npm run demo:transaction.
SELECT id, title, category_id FROM public.tasks WHERE id = 1;

BEGIN;

-- Первая операция корректна, но ещё не зафиксирована.
UPDATE public.tasks
SET title = 'Временное изменение: должно откатиться'
WHERE id = 1;

SELECT id, title, category_id FROM public.tasks WHERE id = 1;

-- Вторая операция намеренно нарушает FK: категории 0 нет.
UPDATE public.tasks SET category_id = 0 WHERE id = 1;

-- После ошибки 23503 отменяем ВСЮ транзакцию, включая первое UPDATE.
ROLLBACK;

-- Название снова «Изучить функции», category_id снова 1.
SELECT id, title, category_id FROM public.tasks WHERE id = 1;
