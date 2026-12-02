const result = document.getElementById("result");

let currentNumber = "0";
let firstNumber = null;
let operation = null;
let shouldResetScreen = false;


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


// Очистка
document
    .getElementById("btn_op_clear")
    .addEventListener("click", function () {

        currentNumber = "0";
        firstNumber = null;
        operation = null;
        shouldResetScreen = false;

        updateScreen();
    });


// Плюс / минус
document
    .getElementById("btn_op_sign")
    .addEventListener("click", function () {

        if (currentNumber !== "0" && currentNumber !== "Error") {
            currentNumber = String(
                Number(currentNumber) * -1
            );
        }

        updateScreen();
    });


// Проценты
document
    .getElementById("btn_op_percent")
    .addEventListener("click", function () {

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
document
    .getElementById("btn_op_sqrt")
    .addEventListener("click", function () {

        if (Number(currentNumber) < 0) {
            showError(); // корень из отрицательного числа
            return;
        }

        applyUnary(Math.sqrt);
    });


// Квадрат числа
document
    .getElementById("btn_op_sqr")
    .addEventListener("click", function () {

        applyUnary(function (x) {
            return x * x;
        });
    });


// Обратное число (1/x)
document
    .getElementById("btn_op_inv")
    .addEventListener("click", function () {

        if (Number(currentNumber) === 0) {
            showError(); // деление на ноль
            return;
        }

        applyUnary(function (x) {
            return 1 / x;
        });
    });


// Модуль числа
document
    .getElementById("btn_op_abs")
    .addEventListener("click", function () {

        applyUnary(Math.abs);
    });


// Цифры
document
    .getElementById("btn_digit_0")
    .addEventListener("click", () => inputDigit("0"));

document
    .getElementById("btn_digit_1")
    .addEventListener("click", () => inputDigit("1"));

document
    .getElementById("btn_digit_2")
    .addEventListener("click", () => inputDigit("2"));

document
    .getElementById("btn_digit_3")
    .addEventListener("click", () => inputDigit("3"));

document
    .getElementById("btn_digit_4")
    .addEventListener("click", () => inputDigit("4"));

document
    .getElementById("btn_digit_5")
    .addEventListener("click", () => inputDigit("5"));

document
    .getElementById("btn_digit_6")
    .addEventListener("click", () => inputDigit("6"));

document
    .getElementById("btn_digit_7")
    .addEventListener("click", () => inputDigit("7"));

document
    .getElementById("btn_digit_8")
    .addEventListener("click", () => inputDigit("8"));

document
    .getElementById("btn_digit_9")
    .addEventListener("click", () => inputDigit("9"));


// Точка
document
    .getElementById("btn_digit_dot")
    .addEventListener("click", inputDot);


// Операции
document
    .getElementById("btn_op_plus")
    .addEventListener("click", () => chooseOperation("+"));

document
    .getElementById("btn_op_minus")
    .addEventListener("click", () => chooseOperation("-"));

document
    .getElementById("btn_op_mult")
    .addEventListener("click", () => chooseOperation("*"));

document
    .getElementById("btn_op_div")
    .addEventListener("click", () => chooseOperation("/"));


document
    .getElementById("btn_op_equal")
    .addEventListener("click", calculate);


// ===== Своя формула =====
// f(a, b) = (√(a² + b²) + |a − b|) / (1 + |a·b|)
const formulaA = document.getElementById("formula-a");
const formulaB = document.getElementById("formula-b");
const formulaResult = document.getElementById("formula-result");


document
    .getElementById("formula-calc")
    .addEventListener("click", function () {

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
    });


// ===== Смена темы =====

// Кнопка в шапке
document
    .getElementById("themeButton")
    .addEventListener("click", function () {

        document.body.classList.toggle("dark");

        const isDark = document.body.classList.contains("dark");

        this.textContent = isDark ? "🌙" : "☀️";

        // Синхронизируем выпадающий список
        document.getElementById("style-select").value = isDark ? "dark" : "light";

    });


// Выпадающий список
document
    .getElementById("style-select")
    .addEventListener("change", function () {

        document.body.classList.remove("dark");
        document.body.classList.remove("light");

        if (this.value === "dark") {
            document.body.classList.add("dark");
        }

        if (this.value === "light") {
            document.body.classList.add("light");
        }

        const isDark = document.body.classList.contains("dark");

        document.getElementById("themeButton").textContent = isDark ? "🌙" : "☀️";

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

