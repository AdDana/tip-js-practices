"use strict";

const totalTasks = 15;
const completedTasks = 0;
const dailyLimit = 4;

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
// Проверяем dailyLimit.
else if (typeof dailyLimit !== "number") {
  console.log("Ошибка: dailyLimit должно быть числом");
} else if (Number.isInteger(dailyLimit) === false) {
  console.log("Ошибка: dailyLimit должно быть целым числом");
} else if (dailyLimit < 1 || dailyLimit > 1000) {
  console.log("Ошибка: dailyLimit должно быть от 1 до 1000");
}
// Всё в порядке — считаем план.
else {
  let remainingTasks = totalTasks - completedTasks;
  console.log("Осталось задач: " + remainingTasks);

  if (remainingTasks === 0) {
    console.log("Все задачи уже выполнены");
    console.log("Потребуется дней: 0");
  } else {
    let day = 0;

    while (remainingTasks > 0) {
      day = day + 1;

      // Сколько задач делаем сегодня.
      let tasksToday = dailyLimit;
      if (remainingTasks < tasksToday) {
        tasksToday = remainingTasks;
      }

      remainingTasks = remainingTasks - tasksToday;

      console.log("День " + day + ": выполнено " + tasksToday + ", осталось " + remainingTasks);
    }

    console.log("Потребуется дней: " + day);
  }
}