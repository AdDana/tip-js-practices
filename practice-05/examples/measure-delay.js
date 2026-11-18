// Три измерения последовательной и параллельной загрузки через локальный API.
import { createApiServer } from "../api/server.mjs";
const server = createApiServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const endpoint = `http://127.0.0.1:${server.address().port}/api/debug/delay?ms=150`;
  const times = [];
  for (let i = 0; i < 3; i += 1) {
    const sequentialStart = performance.now();
    await fetch(endpoint);
    await fetch(endpoint);
    const sequential = performance.now() - sequentialStart;
    const concurrentStart = performance.now();
    await Promise.all([fetch(endpoint), fetch(endpoint)]);
    const concurrent = performance.now() - concurrentStart;
    times.push({ sequential: Number(sequential.toFixed(1)), concurrent: Number(concurrent.toFixed(1)) });
  }
  console.table(times);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
