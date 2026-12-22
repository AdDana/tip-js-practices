import { createApp } from './app.js';

const raw = process.argv[2] ?? process.env.API_PORT ?? '5505';
const port = Number(raw);
if (!/^\d+$/.test(raw) || !Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('Порт должен быть целым числом от 1024 до 65535.');
  process.exit(1);
}

const server = createApp({ allowTaskCreation: true }).listen(port, '127.0.0.1', () => {
  console.log(`API КР3: http://localhost:${port}/api`);
  console.log(`HTTP-клиент проверки КР3: http://localhost:${port}/kr3-check`);
  console.log('Режим КР3: операции чтения и POST /api/tasks. Остановка: Ctrl+C.');
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Порт ${port} занят.` : error.message);
  process.exitCode = 1;
});
