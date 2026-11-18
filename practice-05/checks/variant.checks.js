// Самостоятельная проверка варианта 2 на реальном учебном API.
import assert from "node:assert/strict";
import { createApiServer } from "../api/server.mjs";
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";
import { variantFilters, variantNumber } from "../src/variant.js";

const server = createApiServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const api = createTaskApi(createApiClient({ baseUrl }));
  const { tasks, meta } = await api.loadInitialData(variantFilters);
  const ids = tasks.map((task) => task.id);
  assert.equal(variantNumber, 2);
  assert.deepEqual(ids, [1, 10, 16, 25, 31]);
  assert.equal(meta.total, 5);
  console.log("Вариант", variantNumber, "фильтр", variantFilters);
  console.log("URL:", `${baseUrl}/tasks?completed=true`);
  console.log("id:", ids, "meta.total:", meta.total);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
