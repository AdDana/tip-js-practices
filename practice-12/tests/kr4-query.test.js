import assert from 'node:assert/strict';
import test from 'node:test';
import { buildListTasksQuery } from '../src/query-builders.js';
import { requireTestDatabaseConfig } from '../tools/test-database.mjs';

const compact = value => value.replace(/\s+/g, ' ').trim();

test('КР4: частичный completed:false создаёт только один параметр', () => {
  const query = buildListTasksQuery({ completed: false });
  assert.deepEqual(query.values, [false]);
  assert.match(compact(query.text), /WHERE completed = \$1 ORDER BY id$/);
  assert.doesNotMatch(query.text, /\$2/);
});

test('КР4: отсутствие фильтров допустимо', () => {
  for (const filters of [undefined, {}]) {
    const query = buildListTasksQuery(filters);
    assert.deepEqual(query.values, []);
    assert.doesNotMatch(query.text, /\bWHERE\b/);
  }
});

test('КР4: null и undefined не создают условия', () => {
  const query = buildListTasksQuery({ completed: false, priority: undefined, categoryId: null, q: undefined });
  assert.deepEqual(query.values, [false]);
  assert.match(compact(query.text), /WHERE completed = \$1 ORDER BY id$/);
});

test('КР4: значения q экранируются и остаются параметрами', () => {
  const query = buildListTasksQuery({ q: '50%_готово\\да' });
  assert.deepEqual(query.values, ['%50\\%\\_готово\\\\да%']);
  assert.match(compact(query.text), /WHERE title ILIKE \$1 ESCAPE '\\' ORDER BY id$/);
  assert.doesNotMatch(query.text, /готово/);
});

test('КР4: унаследованные поля не считаются фильтрами', () => {
  const query = buildListTasksQuery(Object.create({ completed: true, q: 'x' }));
  assert.deepEqual(query.values, []);
  assert.doesNotMatch(query.text, /\bWHERE\b/);
});

test('КР4: неправильные типы фильтра отклоняются', () => {
  for (const filters of [null, [], 0, 'x']) assert.throws(() => buildListTasksQuery(filters), /объект/);
  assert.throws(() => buildListTasksQuery({ q: 42 }), /строкой/);
});

test('КР4: защита тестовой БД требует URL, суффикс и явный флаг', () => {
  const url = 'postgresql://test@127.0.0.1:5434/tip_pr12_test';
  assert.throws(() => requireTestDatabaseConfig({}), /не пропускается/);
  assert.throws(() => requireTestDatabaseConfig({ DATABASE_URL: url }), /ALLOW_TEST_DB_RESET/);
  assert.throws(() => requireTestDatabaseConfig({ DATABASE_URL: 'postgresql://test@127.0.0.1/main', ALLOW_TEST_DB_RESET: 'true' }), /отдельная база/);
  assert.equal(requireTestDatabaseConfig({ DATABASE_URL: url, ALLOW_TEST_DB_RESET: 'true' }).database, 'tip_pr12_test');
});
