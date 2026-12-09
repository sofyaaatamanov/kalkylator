// Контрольная строка: если видишь её в консоли — исполняется ЭТОТ файл
console.log("script.js: версия с доп. функциями загружена");


const result = document.getElementById("result");

let currentNumber = "0";
let firstNumber = null;
let operation = null;
let shouldResetScreen = false;


// Вывод числа на экран
function updateScreen() {
    result.textContent = currentNumber;
    result.classList.toggle("error", currentNumber === "Ошибка");
}


// Ввод цифры
function inputDigit(digit) {

    if (currentNumber === "Ошибка" || currentNumber === "0" || shouldResetScreen) {
        currentNumber = digit;
        shouldResetScreen = false;
    } else {
        currentNumber += digit;
    }

    updateScreen();
}


// Ввод точки
function inputDot() {

    if (currentNumber === "Ошибка") return;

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

    if (currentNumber === "Ошибка") return;

    if (firstNumber !== null && operation !== null) {
        calculate();

        if (currentNumber === "Ошибка") return;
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
                currentNumber = "Ошибка";
                firstNumber = null;
                operation = null;

                updateScreen();

                return;
            }

            answer = firstNumber / secondNumber;
            break;
    }


    currentNumber = String(
        Number(answer.toFixed(8))
    );

    firstNumber = null;
    operation = null;

    shouldResetScreen = true;

    updateScreen();
}


// Унарные операции: корень, квадрат, обратное число, модуль
function applyUnary(fn) {

    if (currentNumber === "Ошибка") return;

    const x = Number(currentNumber);
    const answer = fn(x);

    if (Number.isNaN(answer) || !Number.isFinite(answer)) {
        currentNumber = "Ошибка";
        firstNumber = null;
        operation = null;

        updateScreen();

        return;
    }

    currentNumber = String(
        Number(answer.toFixed(8))
    );

    shouldResetScreen = true;

    updateScreen();
}


// ===== ДЕЛЕГИРОВАНИЕ: один обработчик на ВСЕ клики страницы =====
// Не зависит от порядка загрузки и не падает, если кнопки нет в HTML.
document.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (button === null) return;

    const id = button.id;

    // Цифры
    if (id.startsWith("btn_digit_") && id !== "btn_digit_dot") {
        inputDigit(id.replace("btn_digit_", ""));
        return;
    }


    switch (id) {

        // Точка
        case "btn_digit_dot":
            inputDot();
            break;


        // Операции
        case "btn_op_plus":
            chooseOperation("+");
            break;

        case "btn_op_minus":
            chooseOperation("-");
            break;

        case "btn_op_mult":
            chooseOperation("*");
            break;

        case "btn_op_div":
            chooseOperation("/");
            break;


        // Равно
        case "btn_op_equal":
            calculate();
            break;


        // Очистка
        case "btn_op_clear":

            currentNumber = "0";
            firstNumber = null;
            operation = null;
            shouldResetScreen = false;

            updateScreen();
            break;


        // Плюс / минус
        case "btn_op_sign":

            if (currentNumber !== "0" && currentNumber !== "Ошибка") {
                currentNumber = String(
                    Number(currentNumber) * -1
                );
            }

            updateScreen();
            break;


        // Проценты
        case "btn_op_percent":

            if (currentNumber === "Ошибка") break;

            currentNumber = String(
                Number(currentNumber) / 100
            );

            updateScreen();
            break;


        // Корень из числа
        case "btn_op_sqrt":

            if (Number(currentNumber) < 0) {
                currentNumber = "Ошибка"; // корень из отрицательного числа
                firstNumber = null;
                operation = null;

                updateScreen();

                break;
            }

            applyUnary(Math.sqrt);
            break;


        // Квадрат числа
        case "btn_op_sqr":

            applyUnary(function (x) {
                return x * x;
            });
            break;


        // Обратное число (1/x)
        case "btn_op_inv":

            if (Number(currentNumber) === 0) {
                currentNumber = "Ошибка"; // деление на ноль
                firstNumber = null;
                operation = null;

                updateScreen();

                break;
            }

            applyUnary(function (x) {
                return 1 / x;
            });
            break;


        // Модуль числа
        case "btn_op_abs":

            applyUnary(Math.abs);
            break;


        // Формула
        case "formula-calc": {

            const inputA = document.getElementById("formula-a");
            const inputB = document.getElementById("formula-b");
            const output = document.getElementById("formula-result");

            if (inputA === null || inputB === null || output === null) break;

            const a = Number(inputA.value);
            const b = Number(inputB.value);

            if (Number.isNaN(a) || Number.isNaN(b)) {
                output.textContent = "Ошибка";
                output.classList.add("error");
                break;
            }

            const numerator = Math.sqrt(a * a + b * b) + Math.abs(a - b);
            const denominator = 1 + Math.abs(a * b);
            const answer = numerator / denominator;

            if (Number.isNaN(answer) || !Number.isFinite(answer)) {
                output.textContent = "Ошибка";
                output.classList.add("error");
                break;
            }

            output.classList.remove("error");
            output.textContent = "f(" + a + ", " + b + ") = " + Number(answer.toFixed(8));
            break;
        }


        // Кнопка темы в шапке
        case "themeButton": {

            const isLight = document.body.classList.contains("beige");

            if (isLight) {
                document.body.classList.remove("beige");
            } else {
                document.body.classList.add("beige");
            }

            button.textContent = isLight ? "🌙" : "☀️";

            const select = document.getElementById("style-select");

            if (select !== null) {
                select.value = isLight ? "dark" : "beige";
            }

            break;
        }
    }

});


// Выпадающий список темы
document.addEventListener("change", function (event) {

    if (event.target.id !== "style-select") return;

    document.body.classList.remove("beige");

    if (event.target.value === "beige") {
        document.body.classList.add("beige");
    }

    const themeButton = document.getElementById("themeButton");

    if (themeButton !== null) {
        themeButton.textContent = event.target.value === "beige" ? "☀️" : "🌙";
    }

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

