import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/errors.js';
import { validateTaskInput } from '../../src/task-validation.js';
import { parseFilters, parsePositiveId } from '../../src/validation.js';

const categories = new Set([1, 2, 3]);

test('parsePositiveId принимает диапазон integer PostgreSQL', () => {
  assert.equal(parsePositiveId('1'), 1);
  assert.equal(parsePositiveId('2147483647'), 2147483647);
});

test('parsePositiveId отклоняет неоднозначные и недопустимые значения', () => {
  for (const value of ['0', '-1', '+1', '01', '1.0', ' 1', '2147483648', 'abc']) {
    assert.equal(parsePositiveId(value), null, value);
  }
});

test('parseFilters разбирает полный набор фильтров', () => {
  const params = new URLSearchParams({
    completed: 'false',
    priority: 'high',
    categoryId: '2',
    q: '  ПРОВЕР  ',
  });
  assert.deepEqual(parseFilters(params), {
    completed: false,
    priority: 'high',
    categoryId: 2,
    q: 'ПРОВЕР',
  });
});

test('parseFilters возвращает нейтральные значения без query', () => {
  assert.deepEqual(parseFilters(new URLSearchParams()), {
    completed: null,
    priority: null,
    categoryId: null,
    q: '',
  });
});

test('parseFilters отклоняет неизвестный и повторённый параметр', () => {
  assert.throws(
    () => parseFilters(new URLSearchParams('page=1')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
  assert.throws(
    () => parseFilters(new URLSearchParams('q=a&q=b')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
});

test('validateTaskInput нормализует POST без изменения исходного объекта', () => {
  const source = { title: '  Новая задача  ', priority: 'medium', categoryId: 2 };
  const result = validateTaskInput(source, { categoryIds: categories });
  assert.deepEqual(result, { title: 'Новая задача', priority: 'medium', categoryId: 2 });
  assert.equal(source.title, '  Новая задача  ');
  assert.notEqual(result, source);
});

test('validateTaskInput сохраняет false при частичном обновлении', () => {
  assert.deepEqual(
    validateTaskInput({ completed: false }, { partial: true, categoryIds: categories }),
    { completed: false },
  );
});

function invalid(value, keys = [], partial = false) {
  assert.throws(
    () => validateTaskInput(value, { partial, categoryIds: categories }),
    (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 400);
      assert.equal(error.code, 'VALIDATION_ERROR');
      for (const key of keys) {
        assert.ok(Object.hasOwn(error.details, key), `Нет details.${key}`);
      }
      return true;
    },
    `Вход: ${JSON.stringify(value)}`,
  );
}

test('validateTaskInput отклоняет не-объект, массив и null', () => {
  for (const value of [undefined, null, [], 'строка', 42, true, new Date(0)]) {
    invalid(value);
  }
});

test('validateTaskInput сообщает обязательные и неизвестные поля POST', () => {
  invalid({}, ['title', 'priority', 'categoryId']);
  const value = JSON.parse('{"id":99,"completed":false,"extra":1,"__proto__":{"polluted":true}}');
  invalid(value, ['title', 'priority', 'categoryId', 'id', 'completed', 'extra', '__proto__']);
  assert.equal({}.polluted, undefined);
  const valid = { title: 'X', priority: 'low', categoryId: 1 };
  for (const key of ['title', 'priority', 'categoryId']) {
    const missing = { ...valid };
    delete missing[key];
    invalid(missing, [key]);
  }
});

test('validateTaskInput отклоняет пустой PATCH и несуществующую категорию', () => {
  invalid({}, ['body'], true);
  invalid({ id: 4 }, ['id', 'body'], true);
  const source = Object.freeze({ title: 'Не применять', categoryId: 999 });
  invalid(source, ['categoryId'], true);
  assert.deepEqual(source, { title: 'Не применять', categoryId: 999 });
  invalid({ title: 'X', priority: 'low', categoryId: 999 }, ['categoryId']);
});

test('validateTaskInput проверяет границы title, priority и тип completed', () => {
  const options = { partial: true, categoryIds: categories };
  for (const title of [null, 42, '', '   ', 'я'.repeat(101)]) {
    invalid({ title }, ['title'], true);
  }
  for (const length of [1, 100]) {
    assert.deepEqual(validateTaskInput({ title: `  ${'я'.repeat(length)}  ` }, options), {
      title: 'я'.repeat(length),
    });
  }
  for (const priority of [null, 1, '', 'HIGH', 'urgent']) {
    invalid({ priority }, ['priority'], true);
  }
  for (const priority of ['low', 'medium', 'high']) {
    assert.deepEqual(validateTaskInput({ priority }, options), { priority });
  }
  for (const completed of ['false', 0, null]) {
    invalid({ completed }, ['completed'], true);
  }
  for (const completed of [false, true]) {
    assert.deepEqual(validateTaskInput({ completed }, options), { completed });
  }
  for (const categoryId of ['2', 0, -1, 1.5, 2147483648, null]) {
    invalid({ categoryId }, ['categoryId'], true);
  }
  assert.deepEqual(
    validateTaskInput(
      { categoryId: 2147483647 },
      { partial: true, categoryIds: new Set([2147483647]) },
    ),
    { categoryId: 2147483647 },
  );
  assert.throws(() => validateTaskInput({ title: 'X' }), /categoryIds должен быть Set/);
});
