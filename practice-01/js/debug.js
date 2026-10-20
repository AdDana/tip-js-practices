"use strict";

// Исходные данные — строки. Преобразуем их в числа.
const plannedText = "8";
const completedText = "3";
const additionalText = "2";

const planned = Number(plannedText);
const completed = Number(completedText);
const additional = Number(additionalText);

// Считаем выполненные и оставшиеся.
const completedTotal = completed + additional;
const remainingTasks = planned - completedTotal;

console.log("Выполнено: " + completedTotal);
console.log("Осталось: " + remainingTasks);

// Считаем сумму чисел от 1 до 4 включительно.
let controlSum = 0;

for (let taskNumber = 1; taskNumber <= 4; taskNumber = taskNumber + 1) {
  controlSum = controlSum + taskNumber;
}

console.log("Контрольная сумма: " + controlSum);