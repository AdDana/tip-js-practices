const demoTasks = [
  { id: 1,  title: "Изучить функции",           completed: true,  priority: "medium" },
  { id: 4,  title: "Подготовить модель задач",  completed: false, priority: "high"   },
  { id: 7,  title: "Проверить методы массивов", completed: false, priority: "low"    },
  { id: 10, title: "Оформить README",           completed: true,  priority: "medium" },
];

function getPendingTasks(tasks) {
  return tasks.filter(function (task) {
    return task.completed === false;
  });
}

const pendingFromDemo = getPendingTasks(demoTasks);
const idsFromDemo = pendingFromDemo.map(function (task) {
  return task.id;
});
console.log("Отбор из demoTasks:", idsFromDemo);

const pendingFromEmpty = getPendingTasks([]);
console.log("Отбор из []:", pendingFromEmpty);