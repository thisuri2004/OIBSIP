
/* =========================================
   TEMPORA - TEMPERATURE CONVERTER
   JavaScript Functionality
========================================= */

const converterForm = document.getElementById("converterForm");

const temperatureInput = document.getElementById("temperature");
const unitSelect = document.getElementById("unit");

const celsiusResult = document.getElementById("celsiusResult");
const fahrenheitResult = document.getElementById("fahrenheitResult");
const kelvinResult = document.getElementById("kelvinResult");

const errorMessage = document.getElementById("errorMessage");


// ---------- FORMAT RESULT ----------

function formatTemperature(value) {
    return Number(value.toFixed(2)).toString();
}


// ---------- CONVERT TEMPERATURE ----------

converterForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const inputValue = temperatureInput.value.trim();
    const selectedUnit = unitSelect.value;

    // Check empty input

    if (inputValue === "") {
        showError("Please enter a temperature.");
        return;
    }

    const temperature = Number(inputValue);

    // Check valid number

    if (!Number.isFinite(temperature)) {
        showError("Please enter a valid numeric temperature.");
        return;
    }

    // Convert input to Celsius first

    let celsius;

    if (selectedUnit === "C") {
        celsius = temperature;
    }

    else if (selectedUnit === "F") {
        celsius = (temperature - 32) * 5 / 9;
    }

    else if (selectedUnit === "K") {
        celsius = temperature - 273.15;
    }

    else {
        showError("Please select a valid temperature unit.");
        return;
    }

    // Absolute zero validation

    if (celsius < -273.15 - 1e-10) {
        showError(
            "Temperature cannot be below absolute zero (-273.15 °C)."
        );
        return;
    }

    // Calculate all three units

    const fahrenheit = (celsius * 9 / 5) + 32;
    const kelvin = celsius + 273.15;

    // Display results

    celsiusResult.textContent =
        `${formatTemperature(celsius)} °C`;

    fahrenheitResult.textContent =
        `${formatTemperature(fahrenheit)} °F`;

    kelvinResult.textContent =
        `${formatTemperature(kelvin)} K`;

    // Clear error message

    errorMessage.textContent = "";

    // Animate conversion result cards

    document.querySelectorAll(".result-card").forEach((card) => {

        card.classList.remove("updated");

        void card.offsetWidth;

        card.classList.add("updated");

    });

});


// ---------- SHOW ERROR ----------

function showError(message) {

    errorMessage.textContent = message;

    celsiusResult.textContent = "--";
    fahrenheitResult.textContent = "--";
    kelvinResult.textContent = "--";

    // Remove animation when an error occurs

    document.querySelectorAll(".result-card").forEach((card) => {
        card.classList.remove("updated");
    });

}
