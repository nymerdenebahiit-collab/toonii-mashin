const expressionElement = document.getElementById("expression");
const resultElement = document.getElementById("result");
const keys = document.querySelector(".keys");

let expression = "";
let justCalculated = false;

const operators = ["+", "-", "*", "/", "%"];

function updateDisplay(result = null) {
  expressionElement.textContent = expression || "0";
  resultElement.textContent = result ?? previewResult();
}

function previewResult() {
  if (!expression) {
    return "0";
  }

  try {
    const value = evaluateExpression(expression);
    return formatNumber(value);
  } catch {
    return "0";
  }
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const rounded = Math.round((value + Number.EPSILON) * 1e10) / 1e10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function evaluateExpression(input) {
  const sanitized = input.replace(/%/g, "/100");
  return Function(`"use strict"; return (${sanitized})`)();
}

function appendValue(value) {
  if (justCalculated && !operators.includes(value)) {
    expression = "";
  }

  justCalculated = false;

  if (operators.includes(value)) {
    if (!expression && value !== "-") {
      return;
    }

    if (operators.includes(expression.at(-1))) {
      expression = expression.slice(0, -1) + value;
      updateDisplay();
      return;
    }
  }

  if (value === ".") {
    const currentChunk = expression.split(/[+\-*/%]/).at(-1);
    if (currentChunk.includes(".")) {
      return;
    }
  }

  expression += value;
  updateDisplay();
}

function clearAll() {
  expression = "";
  justCalculated = false;
  updateDisplay("0");
}

function deleteLast() {
  if (justCalculated) {
    clearAll();
    return;
  }

  expression = expression.slice(0, -1);
  updateDisplay();
}

function calculate() {
  if (!expression) {
    return;
  }

  try {
    const value = evaluateExpression(expression);
    const formatted = formatNumber(value);

    if (formatted === "Error") {
      throw new Error("Invalid result");
    }

    expression = formatted;
    justCalculated = true;
    updateDisplay(formatted);
  } catch {
    expression = "";
    justCalculated = false;
    expressionElement.textContent = "Invalid expression";
    resultElement.textContent = "Error";
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { value, action } = button.dataset;

  if (action === "clear") {
    clearAll();
    return;
  }

  if (action === "delete") {
    deleteLast();
    return;
  }

  if (action === "calculate") {
    calculate();
    return;
  }

  appendValue(value);
});

window.addEventListener("keydown", (event) => {
  const allowedKeys = "0123456789.+-*/%";

  if (allowedKeys.includes(event.key)) {
    appendValue(event.key);
    return;
  }

  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
    return;
  }

  if (event.key === "Backspace") {
    deleteLast();
    return;
  }

  if (event.key === "Escape") {
    clearAll();
  }
});

updateDisplay("0");
