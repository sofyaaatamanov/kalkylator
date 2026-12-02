// ЛР 1. Calculator — логика калькулятора, темы и своя формула
// Атаманова Софья Витальевна, гр. ИБМ3-54Б

const resultEl = document.getElementById('result');

let current = '0';
let previous = null;
let operator = null;
let resetOnNextDigit = false;

// ===== Форматирование чисел =====
// Округляет до 10 значащих цифр; очень большое число -> 0;
// бесконечность и NaN -> 'Error' (обрабатывается выше).
const MAX_VALUE = 1e15;
const MIN_VALUE = 1e-12;

function formatNumber(x) {
  if (typeof x !== 'number' || Number.isNaN(x)) return 'Error';
  if (!Number.isFinite(x)) return 'Error';
  if (Math.abs(x) > MAX_VALUE) return '0';   // очень большое число — ноль
  if (Math.abs(x) > 0 && Math.abs(x) < MIN_VALUE) return '0'; // очень малое — ноль
  if (x === 0) return '0';
  // Округление до 10 значащих цифр и удаление хвостов вроде 0.30000000000000004
  let s = String(parseFloat(x.toPrecision(10)));
  // Научная запись (1e-7 и т.п.) переводим в обычный вид
  if (s.includes('e')) {
    const sign = x < 0 ? '-' : '';
    const fixed = Math.abs(x).toFixed(10);
    s = sign + String(parseFloat(fixed));
  }
  return s;
}

function setError() {
  current = 'Error';
  previous = null;
  operator = null;
  resetOnNextDigit = true;
  updateDisplay();
}

function updateDisplay() {
  resultEl.textContent = current;
  resultEl.classList.toggle('error', current === 'Error');
}

// ===== Ввод =====
function inputDigit(digit) {
  if (current === 'Error' || current === '0' || resetOnNextDigit) {
    current = digit;
    resetOnNextDigit = false;
  } else {
    current += digit;
  }
  updateDisplay();
}

function inputDot() {
  if (current === 'Error') return;
  if (resetOnNextDigit) {
    current = '0';
    resetOnNextDigit = false;
  }
  if (!current.includes('.')) {
    current += '.';
  }
  updateDisplay();
}

// ===== Операции =====
function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  resetOnNextDigit = false;
  updateDisplay();
}

function toggleSign() {
  if (current === 'Error') return setError();
  const x = parseFloat(current);
  if (Number.isNaN(x)) return setError();
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

function toPercent() {
  const x = parseFloat(current);
  if (Number.isNaN(x)) return setError();
  current = formatNumber(x / 100);
  if (current === 'Error') return setError();
  resetOnNextDigit = true;
  updateDisplay();
}

// Унарные функции: sqrt, sqr, inv, abs
function applyUnary(fn) {
  const x = parseFloat(current);
  if (Number.isNaN(x)) return setError();
  const result = fn(x);
  if (Number.isNaN(result) || !Number.isFinite(result)) return setError();
  current = formatNumber(result);
  if (current === 'Error') return setError();
  resetOnNextDigit = true;
  updateDisplay();
}

function compute(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case 'x': return a * b;
    case '/':
      if (b === 0) return NaN;   // деление на ноль — ошибка
      return a / b;
    default: return b;
  }
}

function chooseOperator(op) {
  if (current === 'Error') return;
  if (operator && !resetOnNextDigit) {
    equals();
    if (current === 'Error') return;
  }
  previous = current;
  operator = op;
  resetOnNextDigit = true;
}

function equals() {
  if (operator === null || previous === null) return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  const result = compute(a, b, operator);
  if (Number.isNaN(result) || !Number.isFinite(result)) return setError();
  current = formatNumber(result);
  if (current === 'Error') return setError();
  operator = null;
  previous = null;
  resetOnNextDigit = true;
  updateDisplay();
}

// ===== Привязка кнопок =====
document.querySelectorAll('[id^="btn_digit_"]').forEach((btn) => {
  if (btn.id === 'btn_digit_dot') {
    btn.addEventListener('click', inputDot);
  } else {
    const digit = btn.id.replace('btn_digit_', '');
    btn.addEventListener('click', () => inputDigit(digit));
  }
});

document.getElementById('btn_op_clear').addEventListener('click', clearAll);
document.getElementById('btn_op_sign').addEventListener('click', toggleSign);
document.getElementById('btn_op_percent').addEventListener('click', toPercent);

// Дополнительные функции
document.getElementById('btn_op_sqrt').addEventListener('click', () => {
  if (parseFloat(current) < 0) return setError(); // корень из отрицательного — ошибка
  applyUnary(Math.sqrt);
});
document.getElementById('btn_op_sqr').addEventListener('click', () => applyUnary((x) => x * x));
document.getElementById('btn_op_inv').addEventListener('click', () => {
  if (parseFloat(current) === 0) return setError(); // 1/0 — ошибка
  applyUnary((x) => 1 / x);
});
document.getElementById('btn_op_abs').addEventListener('click', () => applyUnary(Math.abs));

document.getElementById('btn_op_plus').addEventListener('click', () => chooseOperator('+'));
document.getElementById('btn_op_minus').addEventListener('click', () => chooseOperator('-'));
document.getElementById('btn_op_mult').addEventListener('click', () => chooseOperator('x'));
document.getElementById('btn_op_div').addEventListener('click', () => chooseOperator('/'));
document.getElementById('btn_op_equal').addEventListener('click', equals);

// ===== Своя формула =====
// f(a, b) = (√(a² + b²) + |a − b|) / (1 + |a·b|)
const formulaA = document.getElementById('formula-a');
const formulaB = document.getElementById('formula-b');
const formulaBtn = document.getElementById('formula-calc');
const formulaResult = document.getElementById('formula-result');

function applyFormula() {
  const a = parseFloat(formulaA.value);
  const b = parseFloat(formulaB.value);

  if (Number.isNaN(a) || Number.isNaN(b)) {
    formulaResult.textContent = 'Error';
    formulaResult.classList.add('error');
    return;
  }

  const numerator = Math.sqrt(a * a + b * b) + Math.abs(a - b);
  const denominator = 1 + Math.abs(a * b);
  const result = numerator / denominator;

  if (Number.isNaN(result) || !Number.isFinite(result)) {
    formulaResult.textContent = 'Error';
    formulaResult.classList.add('error');
    return;
  }

  formulaResult.classList.remove('error');
  formulaResult.textContent = `f(${formatNumber(a)}, ${formatNumber(b)}) = ${formatNumber(result)}`;
}

formulaBtn.addEventListener('click', applyFormula);

// ===== Переключение тёмной/светлой темы =====
const themeToggleBtn = document.getElementById('theme-toggle');
themeToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('light');
  themeToggleBtn.textContent = document.body.classList.contains('light') ? '☀️' : '🌙';
});

// ===== Выпадающий список смены акцентного цвета =====
const accentSelect = document.getElementById('accent-select');
accentSelect.addEventListener('change', (e) => {
  document.body.classList.remove('theme-lime', 'theme-lime-dark', 'theme-mint');
  document.body.classList.add(e.target.value);
});
document.body.classList.add('theme-lime');

