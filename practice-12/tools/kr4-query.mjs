import assert from 'node:assert/strict';
import { buildListTasksQuery } from '../src/query-builders.js';

const query = buildListTasksQuery({ completed: false });
assert.deepEqual(query.values, [false]);
assert.match(query.text, /WHERE completed = \$1 ORDER BY id$/);
assert.doesNotMatch(query.text, /\$2/);

console.log('buildListTasksQuery({ completed: false })');
console.log('SQL:');
console.log(query.text.trim());
console.log('values:', JSON.stringify(query.values));
