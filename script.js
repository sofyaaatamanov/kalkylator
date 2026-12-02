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


// ===== Дополнительные функции: корень, квадрат, обратное число, модуль =====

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


// Корень из числа
document
    .getElementById("btn_op_sqrt")
    .addEventListener("click", function () {

        if (Number(currentNumber) < 0) {
            currentNumber = "Ошибка"; // корень из отрицательного числа
            firstNumber = null;
            operation = null;

            updateScreen();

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
            currentNumber = "Ошибка"; // деление на ноль
            firstNumber = null;
            operation = null;

            updateScreen();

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

        if (currentNumber !== "0" && currentNumber !== "Ошибка") {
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

        if (currentNumber === "Ошибка") return;

        currentNumber = String(
            Number(currentNumber) / 100
        );

        updateScreen();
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


if (formulaA !== null && formulaB !== null && formulaResult !== null) {

    document
        .getElementById("formula-calc")
        .addEventListener("click", function () {

            const a = Number(formulaA.value);
            const b = Number(formulaB.value);

            if (Number.isNaN(a) || Number.isNaN(b)) {
                formulaResult.textContent = "Ошибка";
                formulaResult.classList.add("error");
                return;
            }

            const numerator = Math.sqrt(a * a + b * b) + Math.abs(a - b);
            const denominator = 1 + Math.abs(a * b);
            const answer = numerator / denominator;

            if (Number.isNaN(answer) || !Number.isFinite(answer)) {
                formulaResult.textContent = "Ошибка";
                formulaResult.classList.add("error");
                return;
            }

            formulaResult.classList.remove("error");
            formulaResult.textContent = "f(" + a + ", " + b + ") = " + Number(answer.toFixed(8));
        });
}


// ===== Смена темы =====

// Кнопка в шапке: переключает тёмную <-> светлую
document
    .getElementById("themeButton")
    .addEventListener("click", function () {

        const isLight = document.body.classList.contains("beige");

        if (isLight) {
            document.body.classList.remove("beige");
            this.textContent = "🌙";
        } else {
            document.body.classList.add("beige");
            this.textContent = "☀️";
        }

        // Синхронизируем выпадающий список
        const select = document.getElementById("style-select");

        if (select !== null) {
            select.value = isLight ? "dark" : "beige";
        }
    });


// Выпадающий список
document
    .getElementById("style-select")
    .addEventListener("change", function () {

        document.body.classList.remove("beige");

        if (this.value === "beige") {
            document.body.classList.add("beige");
        }

        document.getElementById("themeButton").textContent =
            this.value === "beige" ? "☀️" : "🌙";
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


