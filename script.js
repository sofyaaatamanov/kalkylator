const result = document.getElementById("result");

let currentNumber = "0";
let firstNumber = null;
let operation = null;
let shouldResetScreen = false;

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

function updateScreen() {
    result.textContent = currentNumber;
    result.classList.toggle("error", currentNumber === "Error");
}

function showError() {
    currentNumber = "Error";
    firstNumber = null;
    operation = null;
    shouldResetScreen = true;
    updateScreen();
}

function inputDigit(digit) {
    if (currentNumber === "Error" || currentNumber === "0" || shouldResetScreen) {
        currentNumber = digit;
        shouldResetScreen = false;
    } else {
        currentNumber += digit;
    }
    updateScreen();
}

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

function calculate() {
    if (firstNumber === null || operation === null) return;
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

// Кнопки калькулятора
document.getElementById("btn_op_clear").addEventListener("click", () => {
    currentNumber = "0";
    firstNumber = null;
    operation = null;
    shouldResetScreen = false;
    updateScreen();
});

document.getElementById("btn_op_sign").addEventListener("click", () => {
    if (currentNumber !== "0" && currentNumber !== "Error") {
        currentNumber = String(Number(currentNumber) * -1);
    }
    updateScreen();
});

document.getElementById("btn_op_percent").addEventListener("click", () => {
    if (currentNumber === "Error") return;
    currentNumber = formatNumber(Number(currentNumber) / 100);
    if (currentNumber === "Error") {
        showError();
        return;
    }
    shouldResetScreen = true;
    updateScreen();
});

document.getElementById("btn_op_sqrt").addEventListener("click", () => {
    if (Number(currentNumber) < 0) {
        showError();
        return;
    }
    applyUnary(Math.sqrt);
});

document.getElementById("btn_op_sqr").addEventListener("click", () => {
    applyUnary(x => x * x);
});

document.getElementById("btn_op_inv").addEventListener("click", () => {
    if (Number(currentNumber) === 0) {
        showError();
        return;
    }
    applyUnary(x => 1 / x);
});

document.getElementById("btn_op_abs").addEventListener("click", () => {
    applyUnary(Math.abs);
});

// Цифры
["0","1","2","3","4","5","6","7","8","9"].forEach(d => {
    document.getElementById(`btn_digit_\${d}`).addEventListener("click", () => inputDigit(d));
});

document.getElementById("btn_digit_dot").addEventListener("click", inputDot);

// Операции
["+","-","*","/"].forEach(op => {
    const idMap = {"+":"btn_op_plus","-":"btn_op_minus","*":"btn_op_mult","/":"btn_op_div"};
    document.getElementById(idMap[op]).addEventListener("click", () => chooseOperation(op));
});

document.getElementById("btn_op_equal").addEventListener("click", calculate);

// Своя формула
const formulaA = document.getElementById("formula-a");
const formulaB = document.getElementById("formula-b");
const formulaResult = document.getElementById("formula-result");

document.getElementById("formula-calc").addEventListener("click", () => {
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

// Смена темы
const themeButton = document.getElementById("themeButton");
themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeButton.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    document.getElementById("style-select").value = document.body.classList.contains("dark") ? "dark" : "light";
});

document.getElementById("style-select").addEventListener("change", (e) => {
    if (e.target.value === "dark") {
        document.body.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
    }
    themeButton.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// Клавиатура
document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT") return;
    if (event.key >= "0" && event.key <= "9") inputDigit(event.key);
    if (event.key === ".") inputDot();
    if (event.key === "+") chooseOperation("+");
    if (event.key === "-") chooseOperation("-");
    if (event.key === "*") chooseOperation("*");
    if (event.key === "/") chooseOperation("/");
    if (event.key === "Enter" || event.key === "=") calculate();
    if (event.key === "Escape") {
        currentNumber = "0";
        firstNumber = null;
        operation = null;
        shouldResetScreen = false;
        updateScreen();
    }
});

