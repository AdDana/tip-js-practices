// Проверяет полный сценарий данных ПР4 без зависимости от браузера.
import assert from "node:assert/strict";
import { demoTasks, variantTasks } from "../src/data.js";
import { addTask, getTaskStats, removeTask, setTaskCompleted, updateTask } from "../src/task-service.js";
import { loadTasks, saveTasks, removeSavedTasks } from "../src/task-storage.js";
import { validateTaskDraft } from "../src/form-validation.js";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

const storage = new MemoryStorage();

function outcome(label, tasks) {
  const stats = getTaskStats(tasks);
  console.log(label, "id:", tasks.map((t) => t.id),
    "всего:", stats.total, "выполнено:", stats.completed,
    "прогресс:", `${stats.progress.toFixed(1)}%`);
}

const key = "tip-js-practice-04:demo";
let tasks = demoTasks.map((task) => ({ ...task }));
outcome("Демо начало", tasks);
tasks = addTask(tasks, 20, "Изучить localStorage", "high").tasks;
outcome("Добавление 20", tasks);
assert.equal(validateTaskDraft({ id: "4", title: "Повтор", priority: "low" }, tasks).ok, false);
tasks = updateTask(tasks, 4, "Подготовить обновлённую модель", "medium").tasks;
tasks = setTaskCompleted(tasks, 7, true).tasks;
tasks = removeTask(tasks, 1).tasks;
assert.equal(saveTasks(storage, key, tasks).ok, true);
const loaded = loadTasks(storage, key, demoTasks);
assert.deepEqual(loaded.tasks, tasks);
outcome("После операций и восстановления", loaded.tasks);
removeSavedTasks(storage, key);
assert.equal(loadTasks(storage, key, demoTasks).source, "initial");
outcome("После сброса", demoTasks);

const variantKey = "tip-js-practice-04:variant";
let variant = variantTasks.map((task) => ({ ...task }));
outcome("Вариант 2 начало", variant);
variant = addTask(variant, 75, "Проверить ответы к выступлению", "medium").tasks;
variant = updateTask(variant, 23, "Доработать текст выступления", "high").tasks;
variant = removeTask(variant, 37).tasks;
assert.equal(saveTasks(storage, variantKey, variant).ok, true);
assert.deepEqual(loadTasks(storage, variantKey, variantTasks).tasks, variant);
outcome("Вариант 2 после изменений и восстановления", variant);
removeSavedTasks(storage, variantKey);
outcome("Вариант 2 после сброса", variantTasks);

const corrupted = new MemoryStorage();
corrupted.setItem(key, "{not-json");
const fallback = loadTasks(corrupted, key, demoTasks);
assert.equal(fallback.source, "fallback");
assert.ok(fallback.error);
assert.ok(!validateTaskDraft({ id: "20", title: "   ", priority: "high" }, []).ok);
console.log("Собственные проверки: повреждённый JSON и название из пробелов отклонены.");
