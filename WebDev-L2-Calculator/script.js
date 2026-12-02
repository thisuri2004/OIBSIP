
/* =========================================
   NOVA - PREMIUM CALCULATOR
   JAVASCRIPT FUNCTIONALITY
========================================= */

const currentOperandElement = document.getElementById("currentOperand");
const previousOperandElement = document.getElementById("previousOperand");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const actionButtons = document.querySelectorAll("[data-action]");

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetDisplay = false;

let calculationHistory = [];

// ---------- UPDATE DISPLAY ----------

function updateDisplay() {
    currentOperandElement.textContent = currentInput;

    previousOperandElement.textContent = previousInput
        ? `${previousInput} ${operator || ""}`
        : "";
}

// ---------- INPUT NUMBERS ----------

function appendNumber(number) {
    if (shouldResetDisplay || currentInput === "Error") {
        currentInput = number;
        shouldResetDisplay = false;
    } else {
        if (currentInput === "0") {
            currentInput = number;
        } else {
            if (currentInput.replace("-", "").length >= 14) return;
            currentInput += number;
        }
    }

    updateDisplay();
}

// ---------- DECIMAL ----------

function appendDecimal() {
    if (shouldResetDisplay || currentInput === "Error") {
        currentInput = "0.";
        shouldResetDisplay = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

// ---------- SELECT OPERATOR ----------

function chooseOperator(selectedOperator) {
    if (currentInput === "Error") return;

    if (operator && !shouldResetDisplay) {
        calculate();
    }

    previousInput = currentInput;
    operator = selectedOperator;
    shouldResetDisplay = true;

    updateDisplay();
}

// ---------- CALCULATE ----------

function calculate() {
    if (!operator || previousInput === "") return;
    if (currentInput === "Error") return;

    const firstNumber = parseFloat(previousInput);
    const secondNumber = parseFloat(currentInput);

    let result;

    switch (operator) {
        case "+":
            result = firstNumber + secondNumber;
            break;

        case "−":
            result = firstNumber - secondNumber;
            break;

        case "×":
            result = firstNumber * secondNumber;
            break;

        case "÷":
            if (secondNumber === 0) {
                currentInput = "Error";
                previousInput = "Cannot divide by zero";
                operator = null;
                shouldResetDisplay = true;
                updateDisplay();
                return;
            }

            result = firstNumber / secondNumber;
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        currentInput = "Error";
        updateDisplay();
        return;
    }

    const formattedResult = Number(result.toPrecision(12)).toString();

    addToHistory(
        `${previousInput} ${operator} ${currentInput}`,
        formattedResult
    );

    currentInput = formattedResult;
    previousInput = "";
    operator = null;
    shouldResetDisplay = true;

    updateDisplay();
}

// ---------- CLEAR ALL ----------

function clearCalculator() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldResetDisplay = false;

    updateDisplay();
}

// ---------- DELETE LAST DIGIT ----------

function deleteNumber() {
    if (shouldResetDisplay || currentInput === "Error") {
        currentInput = "0";
        shouldResetDisplay = false;
    } else {
        currentInput = currentInput.slice(0, -1);

        if (currentInput === "" || currentInput === "-") {
            currentInput = "0";
        }
    }

    updateDisplay();
}

// ---------- PERCENTAGE ----------

function calculatePercentage() {
    if (currentInput === "Error") return;

    const value = parseFloat(currentInput);

    currentInput = (value / 100).toString();
    shouldResetDisplay = true;

    updateDisplay();
}

// ---------- POSITIVE / NEGATIVE ----------

function toggleSign() {
    if (currentInput === "Error" || currentInput === "0") return;

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}

// ---------- CALCULATION HISTORY ----------

function addToHistory(expression, result) {
    calculationHistory.unshift({ expression, result });

    if (calculationHistory.length > 8) {
        calculationHistory.pop();
    }

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {
        historyList.innerHTML = `
            <p class="empty-history">
                Your calculations will appear here.
            </p>
        `;
        return;
    }

    calculationHistory.forEach((item) => {
        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        const expression = document.createElement("span");
        expression.textContent = item.expression;

        const result = document.createElement("span");
        result.className = "history-result";
        result.textContent = `= ${item.result}`;

        historyItem.append(expression, result);
        historyList.appendChild(historyItem);
    });
}

function clearHistory() {
    calculationHistory = [];
    renderHistory();
}

// ---------- BUTTON EVENTS ----------

numberButtons.forEach((button) => {
    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });
});

operatorButtons.forEach((button) => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});

actionButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;

        switch (action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteNumber();
                break;

            case "decimal":
                appendDecimal();
                break;

            case "calculate":
                calculate();
                break;

            case "percent":
                calculatePercentage();
                break;

            case "sign":
                toggleSign();
                break;
        }
    });
});

clearHistoryButton.addEventListener("click", clearHistory);

// ---------- KEYBOARD SUPPORT ----------

document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        appendNumber(key);
        return;
    }

    if (key === ".") {
        appendDecimal();
        return;
    }

    if (key === "+") {
        chooseOperator("+");
        return;
    }

    if (key === "-") {
        chooseOperator("−");
        return;
    }

    if (key === "*") {
        chooseOperator("×");
        return;
    }

    if (key === "/") {
        event.preventDefault();
        chooseOperator("÷");
        return;
    }

    if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
        return;
    }

    if (key === "Backspace") {
        deleteNumber();
        return;
    }

    if (key === "Escape") {
        clearCalculator();
        return;
    }

    if (key === "%") {
        calculatePercentage();
    }
});

// ---------- INITIALIZE ----------

updateDisplay();
renderHistory();
