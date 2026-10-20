"use strict";

const totalTasks = 15;
const completedTasks = 0;

// Проверяем totalTasks.
if (typeof totalTasks !== "number") {
  console.log("Ошибка: totalTasks должно быть числом");
} else if (Number.isInteger(totalTasks) === false) {
  console.log("Ошибка: totalTasks должно быть целым числом");
} else if (totalTasks < 0 || totalTasks > 1000) {
  console.log("Ошибка: totalTasks должно быть от 0 до 1000");
}
// Проверяем completedTasks.
else if (typeof completedTasks !== "number") {
  console.log("Ошибка: completedTasks должно быть числом");
} else if (Number.isInteger(completedTasks) === false) {
  console.log("Ошибка: completedTasks должно быть целым числом");
} else if (completedTasks < 0 || completedTasks > totalTasks) {
  console.log("Ошибка: completedTasks должно быть от 0 до totalTasks");
}
// Оба нуля — задач нет.
else if (totalTasks === 0 && completedипTasks === 0) {
  console.log("Задач пока нет");
}
// Обычный расчёт.
else {
  const remainingTasks = totalTasks - completedTasks;
  const percentage = completedTasks / totalTasks * 100;

  let status;

  if (completedTasks === 0) {
    status = "Не начато";
  } else if (completedTasks === totalTasks) {
    status = "Завершено";
  } else {
    status = "В работе";
  }

  console.log("Всего задач: " + totalTasks);
  console.log("Выполнено: " + completedTasks);
  console.log("Осталось: " + remainingTasks);
  console.log("Прогресс: " + percentage.toFixed(1) + "%");
  console.log("Статус: " + status);
}