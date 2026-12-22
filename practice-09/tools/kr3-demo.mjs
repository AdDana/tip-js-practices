// Сначала в другом терминале: npm run start:kr3.
const base = process.argv[2] ?? 'http://localhost:5505';

async function show(method, path, draft) {
  const options = { method };
  if (draft !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(draft);
  }
  console.log(`\n${method} ${base}${path}`);
  if (draft !== undefined) console.log('Тело запроса:', JSON.stringify(draft));
  const response = await fetch(base + path, { ...options, signal: AbortSignal.timeout(3000) });
  console.log(`HTTP ${response.status} ${response.statusText}`);
  console.log(JSON.stringify(await response.json(), null, 2));
}

try {
  await show('GET', '/api/tasks?completed=true');
  await show('POST', '/api/tasks', { title: '   ', priority: 'high', categoryId: 1 });
  await show('POST', '/api/tasks', { priority: 'high', categoryId: 1 });
  await show('GET', '/api/health');
} catch (error) {
  console.error('Ошибка запроса. Проверьте запуск npm run start:kr3.', error.message);
  process.exitCode = 1;
}
