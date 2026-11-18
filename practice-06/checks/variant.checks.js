// Выполняет индивидуальный сценарий варианта 2 и возвращает исходные данные.
import assert from "node:assert/strict";
import { createApiServer } from "../api/server.mjs";
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";
import { variantNumber, getVariantFilters } from "../src/variant.js";

const server = createApiServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const api = createTaskApi(createApiClient({ baseUrl }));
  const filters = getVariantFilters(variantNumber);
  const before = await api.getTasks(filters);
  const beforeIds = before.tasks.map((task) => task.id);
  assert.deepEqual(beforeIds, [1, 10, 16, 25, 31]);
  await api.setTaskCompleted(1, false);
  const after = await api.getTasks(filters);
  const afterIds = after.tasks.map((task) => task.id);
  assert.deepEqual(afterIds, [10, 16, 25, 31]);
  console.log("Вариант:", variantNumber, "фильтры:", filters);
  console.log("До:", beforeIds, "total:", before.meta.total);
  console.log("После PATCH /tasks/1 (completed=false):", afterIds, "total:", after.meta.total);
  await api.resetDemoData();
} finally {
  await new Promise((resolve) => server.close(resolve));
}
