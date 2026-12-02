const result = document.getElementById("result");

let currentNumber = "0";
let firstNumber = null;
let operation = null;
let shouldResetScreen = false;


// ===== Безопасная привязка кнопок =====
// Если элемента нет в HTML — скрипт не падает, а пишет предупреждение в консоль.
function on(id, handler) {

    const el = document.getElementById(id);

    if (el !== null) {
        el.addEventListener("click", handler);
    } else {
        console.warn("Не найден элемент с id: " + id);
    }
}


// ===== Форматирование чисел =====
// Округление до 10 значащих цифр; очень большое или очень малое число — 0.
const MAX_VALUE = 1e15;
const MIN_VALUE = 1e-12;


function formatNumber(x) {

    if (typeof x !== "number" || Number.isNaN(x)) return "Error";
    if (!Number.isFinite(x)) return "Error";
    if (Math.abs(x) > MAX_VALUE) return "0";
    if (Math.abs(x) > 0 && Math.abs(x) < MIN_VALUE) return "0";
    if (x === 0) return "0";

    let s = String(Number(x.toPrecision(10)));

    if (s.includes("e")) {
        const sign = x < 0 ? "-" : "";
        s = sign + String(Number(Math.abs(x).toFixed(10)));
    }

    return s;
}


// Вывод числа на экран
function updateScreen() {

    result.textContent = currentNumber;
    result.classList.toggle("error", currentNumber === "Error");
}


// Показ ошибки
function showError() {

    currentNumber = "Error";
    firstNumber = null;
    operation = null;
    shouldResetScreen = true;

    updateScreen();
}


// Ввод цифры
function inputDigit(digit) {

    if (currentNumber === "Error" || currentNumber === "0" || shouldResetScreen) {
        currentNumber = digit;
        shouldResetScreen = false;
    } else {
        currentNumber += digit;
    }

    updateScreen();
}


// Ввод точки
function inputDot() {

    if (currentNumber === "Error") return;

    if (shouldResetScreen) {
        currentNumber = "0";
        shouldResetScreen = false;
    }

    if (!currentNumber.includes(".")) {
        currentNumber += ".";
    }

    updateScreen();
}


// Выбор операции
function chooseOperation(selectedOperation) {

    if (currentNumber === "Error") return;

    if (firstNumber !== null && operation !== null) {
        calculate();

        if (currentNumber === "Error") return;
    }

    firstNumber = Number(currentNumber);

    operation = selectedOperation;

    shouldResetScreen = true;
}


// Выполнение вычисления
function calculate() {

    if (firstNumber === null || operation === null) {
        return;
    }

    const secondNumber = Number(currentNumber);

    let answer;


    switch (operation) {

        case "+":
            answer = firstNumber + secondNumber;
            break;

        case "-":
            answer = firstNumber - secondNumber;
            break;

        case "*":
            answer = firstNumber * secondNumber;
            break;

        case "/":

            if (secondNumber === 0) {
                showError();
                return;
            }

            answer = firstNumber / secondNumber;
            break;
    }


    // Любая математическая ошибка (NaN, бесконечность) — Error
    if (Number.isNaN(answer) || !Number.isFinite(answer)) {
        showError();
        return;
    }

    currentNumber = formatNumber(answer);

    if (currentNumber === "Error") {
        showError();
        return;
    }

    firstNumber = null;
    operation = null;

    shouldResetScreen = true;

    updateScreen();
}


// Унарные операции: корень, квадрат, обратное число, модуль
function applyUnary(fn) {

    const x = Number(currentNumber);

    if (Number.isNaN(x)) {
        showError();
        return;
    }

    const answer = fn(x);

    if (Number.isNaN(answer) || !Number.isFinite(answer)) {
        showError();
        return;
    }

    currentNumber = formatNumber(answer);

    if (currentNumber === "Error") {
        showError();
        return;
    }

    shouldResetScreen = true;

    updateScreen();
}


// ===== Кнопки калькулятора =====

// Очистка
on("btn_op_clear", function () {

    currentNumber = "0";
    firstNumber = null;
    operation = null;
    shouldResetScreen = false;

    updateScreen();
});


// Плюс / минус
on("btn_op_sign", function () {

    if (currentNumber !== "0" && currentNumber !== "Error") {
        currentNumber = String(Number(currentNumber) * -1);
    }

    updateScreen();
});


// Проценты
on("btn_op_percent", function () {

    if (currentNumber === "Error") return;

    currentNumber = formatNumber(Number(currentNumber) / 100);

    if (currentNumber === "Error") {
        showError();
        return;
    }

    shouldResetScreen = true;

    updateScreen();
});


// Корень из числа
on("btn_op_sqrt", function () {

    if (Number(currentNumber) < 0) {
        showError(); // корень из отрицательного числа
        return;
    }

    applyUnary(Math.sqrt);
});


// Квадрат числа
on("btn_op_sqr", function () {

    applyUnary(function (x) {
        return x * x;
    });
});


// Обратное число (1/x)
on("btn_op_inv", function () {

    if (Number(currentNumber) === 0) {
        showError(); // деление на ноль
        return;
    }

    applyUnary(function (x) {
        return 1 / x;
    });
});


// Модуль числа
on("btn_op_abs", function () {

    applyUnary(Math.abs);
});


// Цифры
["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].forEach(function (d) {

    const btn = document.getElementById("btn_digit_" + d);

    if (btn !== null) {
        btn.addEventListener("click", function () {
            inputDigit(d);
        });
    } else {
        console.warn("Не найдена кнопка: btn_digit_" + d);
    }

});


// Точка
on("btn_digit_dot", inputDot);


// Операции
const opButtons = {
    "btn_op_plus": "+",
    "btn_op_minus": "-",
    "btn_op_mult": "*",
    "btn_op_div": "/"
};

Object.keys(opButtons).forEach(function (id) {

    const btn = document.getElementById(id);

    if (btn !== null) {
        btn.addEventListener("click", function () {
            chooseOperation(opButtons[id]);
        });
    } else {
        console.warn("Не найдена кнопка: " + id);
    }

});


// Равно
on("btn_op_equal", calculate);


// ===== Своя формула =====
// f(a, b) = (√(a² + b²) + |a − b|) / (1 + |a·b|)
const formulaA = document.getElementById("formula-a");
const formulaB = document.getElementById("formula-b");
const formulaResult = document.getElementById("formula-result");


function applyFormula() {

    const a = Number(formulaA.value);
    const b = Number(formulaB.value);

    if (Number.isNaN(a) || Number.isNaN(b)) {
        formulaResult.textContent = "Error";
        formulaResult.classList.add("error");
        return;
    }

    const numerator = Math.sqrt(a * a + b * b) + Math.abs(a - b);
    const denominator = 1 + Math.abs(a * b);
    const answer = numerator / denominator;

    if (Number.isNaN(answer) || !Number.isFinite(answer)) {
        formulaResult.textContent = "Error";
        formulaResult.classList.add("error");
        return;
    }

    formulaResult.classList.remove("error");
    formulaResult.textContent = "f(" + formatNumber(a) + ", " + formatNumber(b) + ") = " + formatNumber(answer);
}


on("formula-calc", applyFormula);


// ===== Смена темы =====

const themeButton = document.getElementById("themeButton");


function setTheme(value) {

    document.body.classList.remove("dark");
    document.body.classList.remove("light");

    if (value === "dark") {
        document.body.classList.add("dark");
    }

    if (value === "light") {
        document.body.classList.add("light");
    }

    const isDark = document.body.classList.contains("dark") ||
        !document.body.classList.contains("light");

    if (themeButton !== null) {
        themeButton.textContent = isDark ? "🌙" : "☀️";
    }

    const select = document.getElementById("style-select");

    if (select !== null) {
        select.value = isDark ? "dark" : "light";
    }
}


// Кнопка темы в шапке
on("themeButton", function () {

    const isDark = document.body.classList.contains("dark") ||
        !document.body.classList.contains("light");

    setTheme(isDark ? "light" : "dark");
});


// Выпадающий список
on("style-select", function () {

    setTheme(this.value);
});


// Клавиатура
document.addEventListener("keydown", function (event) {

    // Не мешать вводу в полях формулы
    if (event.target.tagName === "INPUT") {
        return;
    }

    if (event.key >= "0" && event.key <= "9") {
        inputDigit(event.key);
    }


    if (event.key === ".") {
        inputDot();
    }


    if (event.key === "+") {
        chooseOperation("+");
    }


    if (event.key === "-") {
        chooseOperation("-");
    }


    if (event.key === "*") {
        chooseOperation("*");
    }


    if (event.key === "/") {
        chooseOperation("/");
    }


    if (event.key === "Enter" || event.key === "=") {
        calculate();
    }


    if (event.key === "Escape") {

        currentNumber = "0";
        firstNumber = null;
        operation = null;
        shouldResetScreen = false;

        updateScreen();
    }

});

