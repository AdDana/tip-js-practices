// Воспроизводимые проверки для контрольной № 2.
// Запуск из корня проекта: node kr2-checks.mjs
import assert from "node:assert/strict";
import { validateTaskDraft } from "./practice-04/src/form-validation.js";
import { loadTasks, saveTasks } from "./practice-04/src/task-storage.js";
import { demoTasks } from "./practice-04/src/data.js";
import { createApiServer as createReadOnlyServer } from "./practice-05/api/server.mjs";
import { createApiServer as createMutableServer } from "./practice-06/api/server.mjs";
import { createApiClient as createClient05 } from "./practice-05/src/api-client.js";
import { createTaskApi as createTasks05 } from "./practice-05/src/task-api.js";
import { createApiClient as createClient06 } from "./practice-06/src/api-client.js";
import { createTaskApi as createTasks06 } from "./practice-06/src/task-api.js";

const KEY = "tip-js-practice-04:demo";
const clone = (value) => structuredClone(value);

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

function show(title, value) {
  console.log(`\n${title}`);
  console.log(JSON.stringify(value, null, 2));
}

async function withServer(createServer, work) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    return await work(`http://127.0.0.1:${port}/api`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const baseDraft = { id: "20", priority: "high" };
const valid = validateTaskDraft({ ...baseDraft, title: "  Изучить localStorage  " }, []);
const invalid = validateTaskDraft({ ...baseDraft, title: "   " }, []);
assert.deepEqual(valid, {
  ok: true,
  value: { id: 20, title: "Изучить localStorage", priority: "high" },
});
assert.equal(invalid.ok, false);
assert.ok(invalid.errors.title);
show("Задание 1: корректное название", valid);
show("Задание 1: название из пробелов", invalid);

// Этот сценарий изолированно проверяет модуль localStorage. Для проверки
// перезагрузки страницы используется браузерная проверка checks.html.
const storage = new MemoryStorage();
const appended = [...clone(demoTasks), {
  id: 20, title: "Изучить localStorage", priority: "high", completed: false,
}];
assert.deepEqual(saveTasks(storage, KEY, appended), { ok: true });
const restored = loadTasks(storage, KEY, demoTasks);
assert.equal(restored.source, "storage");
assert.ok(restored.tasks.some((task) => task.id === 20));
show("Задание 2: JSON из хранилища", JSON.parse(storage.getItem(KEY)));
show("Задание 2: результат чтения", {
  source: restored.source,
  task20: restored.tasks.find((task) => task.id === 20),
});

await withServer(createReadOnlyServer, async (baseUrl) => {
  const client = createClient05({ baseUrl, timeoutMs: 2000 });
  const api = createTasks05(client);
  const result = await api.getTasks({ completed: false, priority: "high" });
  const ids = result.tasks.map((task) => task.id);
  assert.deepEqual(ids, [4, 13, 34]);
  assert.equal(result.meta.total, 3);
  show("Задание 3: GET /tasks?completed=false&priority=high", {
    ids, metaTotal: result.meta.total,
  });
  try {
    await api.getTaskById(999);
    throw new Error("Ожидался статус 404");
  } catch (error) {
    assert.equal(error.kind, "http");
    assert.equal(error.status, 404);
    show("Задание 4: перехвачена HTTP-ошибка", {
      kind: error.kind, status: error.status, code: error.code,
    });
  }
});

await withServer(createMutableServer, async (baseUrl) => {
  const requests = [];
  const client = createClient06({ baseUrl, timeoutMs: 3000,
    fetchFn: async (url, options) => {
      const response = await fetch(url, options);
      requests.push({
        method: options.method,
        resource: new URL(url).pathname + new URL(url).search,
        status: response.status,
      });
      return response;
    },
  });
  const api = createTasks06(client);
  await api.resetDemoData();
  const before = await api.getTasks({ completed: false });
  assert.ok(before.tasks.some((task) => task.id === 4));
  await api.setTaskCompleted(4, true);
  const after = await api.getTasks({ completed: false });
  assert.ok(!after.tasks.some((task) => task.id === 4));
  const relevant = requests.filter((item) => item.method === "PATCH" ||
    (item.method === "GET" && requests.indexOf(item) > requests.findIndex((x) => x.method === "PATCH")));
  show("Задание 5: реальные HTTP-запросы", relevant);
  show("Задание 5: результат повторной выборки", {
    completedFalseIds: after.tasks.map((task) => task.id),
    containsTask4: after.tasks.some((task) => task.id === 4),
  });
});

console.log("\nВсе пять сценариев КР2 прошли успешно.");
