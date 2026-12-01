const expressionDisplay = document.getElementById("expressionDisplay");
const mainDisplay = document.getElementById("mainDisplay");
const errorBanner = document.getElementById("errorBanner");
const keypad = document.getElementById("keypad");

let currentInput = "0";
let previousInput = "";
let selectedOperator = null;
let shouldResetScreen = false;

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  "%": "%"
};

function clearError() {
  errorBanner.textContent = "";
  errorBanner.classList.add("hidden");
}

function showError(message) {
  errorBanner.textContent = message;
  errorBanner.classList.remove("hidden");
}

function updateDisplay() {
  mainDisplay.textContent = currentInput;
  if (selectedOperator && previousInput !== "") {
    expressionDisplay.textContent = `${previousInput} ${operatorSymbols[selectedOperator]}`;
  } else {
    expressionDisplay.textContent = "";
  }
}

function appendNumber(digit) {
  clearError();

  if (shouldResetScreen) {
    currentInput = digit === "." ? "0." : digit;
    shouldResetScreen = false;
    updateDisplay();
    return;
  }

  if (digit === "." && currentInput.includes(".")) {
    showError("Invalid input: Decimal point already exists.");
    return;
  }

  if (currentInput === "0" && digit !== ".") {
    currentInput = digit;
  } else {
    currentInput += digit;
  }

  updateDisplay();
}

function chooseOperator(op) {
  clearError();

  if (selectedOperator !== null && !shouldResetScreen) {
    evaluate();
  }

  previousInput = currentInput;
  selectedOperator = op;
  shouldResetScreen = true;
  updateDisplay();
}

function evaluate() {
  if (selectedOperator === null || previousInput === "") {
    showError("Invalid operation: Enter a complete expression.");
    return;
  }

  const num1 = parseFloat(previousInput);
  const num2 = parseFloat(currentInput);

  if (Number.isNaN(num1) || Number.isNaN(num2)) {
    showError("Invalid number input.");
    return;
  }

  if ((selectedOperator === "/" || selectedOperator === "%") && num2 === 0) {
    showError("Math Error: Cannot divide by zero.");
    currentInput = "0";
    previousInput = "";
    selectedOperator = null;
    shouldResetScreen = true;
    updateDisplay();
    return;
  }

  let result;
  switch (selectedOperator) {
    case "+":
      result = num1 + num2;
      break;
    case "-":
      result = num1 - num2;
      break;
    case "*":
      result = num1 * num2;
      break;
    case "/":
      result = num1 / num2;
      break;
    case "%":
      result = num1 % num2;
      break;
    default:
      showError("Invalid operator.");
      return;
  }

  const roundedResult = Number(result.toFixed(8));
  expressionDisplay.textContent = `${previousInput} ${operatorSymbols[selectedOperator]} ${currentInput} =`;
  currentInput = String(roundedResult);
  previousInput = "";
  selectedOperator = null;
  shouldResetScreen = true;
  mainDisplay.textContent = currentInput;
}

function clearAll() {
  clearError();
  currentInput = "0";
  previousInput = "";
  selectedOperator = null;
  shouldResetScreen = false;
  updateDisplay();
}

function deleteLast() {
  clearError();
  if (shouldResetScreen) return;

  if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    appendNumber(button.dataset.number);
  } else if (button.dataset.operator !== undefined) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "clear") {
    clearAll();
  } else if (button.dataset.action === "delete") {
    deleteLast();
  } else if (button.dataset.action === "equals") {
    evaluate();
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.key >= "0" && event.key <= "9") || event.key === ".") {
    appendNumber(event.key);
  } else if (["+", "-", "*", "/", "%"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    evaluate();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape") {
    clearAll();
  }
});

updateDisplay();