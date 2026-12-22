export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters = {}) {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
    throw new TypeError('Фильтры должны быть объектом.');
  }
  const conditions = [];
  const values = [];

  // Имена колонок заданы программой; пользовательские значения — только в values.
  for (const [field, column] of [
    ['completed', 'completed'],
    ['priority', 'priority'],
    ['categoryId', 'category_id'],
  ]) {
    if (Object.hasOwn(filters, field) && filters[field] !== null && filters[field] !== undefined) {
      values.push(filters[field]);
      conditions.push(`${column} = $${values.length}`);
    }
  }
  if (Object.hasOwn(filters, 'q') && filters.q !== null && filters.q !== undefined && filters.q !== '') {
    if (typeof filters.q !== 'string') throw new TypeError('q должен быть строкой.');
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  return {
    text: `SELECT ${taskColumns} FROM public.tasks${where} ORDER BY id`,
    values,
  };
}

export function buildUpdateTaskQuery(id, changes) {
  const fields = [
    ['title', 'title'],
    ['completed', 'completed'],
    ['priority', 'priority'],
    ['categoryId', 'category_id'],
  ];
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    throw new TypeError('Изменения должны быть объектом с разрешёнными полями.');
  }
  const keys = Object.keys(changes);
  if (keys.length === 0) throw new TypeError('Не переданы поля для изменения.');
  if (keys.some(key => !fields.some(([field]) => field === key))) {
    throw new TypeError('Неизвестное поле изменения.');
  }

  const assignments = [];
  const values = [];
  for (const [field, column] of fields) {
    // Проверяем наличие свойства: completed: false тоже является изменением.
    if (Object.hasOwn(changes, field)) {
      values.push(changes[field]);
      assignments.push(`${column} = $${values.length}`);
    }
  }
  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns}`,
    values,
  };
}
