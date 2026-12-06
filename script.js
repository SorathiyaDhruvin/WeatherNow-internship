// Weather Data Object
const sampleWeather = {
    current: {
        city: "Vadodara",
        temperature: 28,
        condition: "Sunny",
        humidity: 65,
        windSpeed: 12
    },

    daily: [
        { day: "Monday", condition: "sunny", max: 30, min: 22 },
        { day: "Tuesday", condition: "cloudy", max: 28, min: 21 },
        { day: "Wednesday", condition: "rain", max: 25, min: 20 },
        { day: "Thursday", condition: "partly-cloudy", max: 29, min: 22 },
        { day: "Friday", condition: "sunny", max: 32, min: 24 },
        { day: "Saturday", condition: "sunny", max: 31, min: 23 },
        { day: "Sunday", condition: "cloudy", max: 27, min: 21 }
    ]
};

// Current Temperature Unit
let currentUnit = "C";

// Check Weather Data
console.log(sampleWeather);
console.log(sampleWeather.current.city);
console.log(sampleWeather.daily);


// Select HTML Elements
const cityName = document.getElementById("city-name");
const weatherIcon = document.getElementById("weather-icon");
const currentTemp = document.getElementById("current-temp");
const weatherCondition = document.getElementById("weather-condition");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");


// Weather Emoji Function
function getWeatherEmoji(condition) {

    switch (condition.toLowerCase()) {
        case "sunny":
            return "☀️";

        case "cloudy":
            return "☁️";

        case "rain":
            return "🌧️";

        case "partly-cloudy":
            return "⛅";

        default:
            return "🌤️";
    }
}


// Celsius to Fahrenheit Conversion
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}


// Render Current Weather
function renderCurrent(data) {

    cityName.textContent = data.city;

    weatherIcon.textContent = getWeatherEmoji(data.condition);

    const temperature = currentUnit === "C"
        ? Math.round(data.temperature)
        : toFahrenheit(data.temperature);

    currentTemp.textContent = `${temperature}°${currentUnit}`;

    weatherCondition.textContent = data.condition;

    humidity.textContent = `Humidity: ${data.humidity}%`;

    windSpeed.textContent = `Wind Speed: ${data.windSpeed} km/h`;
}


// Display Current Weather
renderCurrent(sampleWeather.current);


// Select Forecast Container
const forecastContainer = document.getElementById("forecast-container");


// Render 7-Day Forecast
function renderForecast(days) {

    forecastContainer.innerHTML = "";

    days.forEach((day) => {

        const forecastCard = document.createElement("div");

        forecastCard.classList.add("forecast-card");

        const maxTemp = currentUnit === "C"
            ? Math.round(day.max)
            : toFahrenheit(day.max);

        const minTemp = currentUnit === "C"
            ? Math.round(day.min)
            : toFahrenheit(day.min);

        forecastCard.innerHTML = `
            <h3>${day.day}</h3>

            <div class="forecast-icon">
                ${getWeatherEmoji(day.condition)}
            </div>

            <p>${day.condition}</p>

            <p class="forecast-temp">
                ${maxTemp}°${currentUnit} / ${minTemp}°${currentUnit}
            </p>
        `;

        forecastContainer.appendChild(forecastCard);
    });
}


// Display Forecast
renderForecast(sampleWeather.daily);


// Celsius / Fahrenheit Toggle
const unitToggle = document.getElementById("unit-toggle");

unitToggle.addEventListener("click", function () {

    currentUnit = currentUnit === "C" ? "F" : "C";

    // Re-render Current Weather
    renderCurrent(sampleWeather.current);

    // Re-render Forecast
    renderForecast(sampleWeather.daily);

    // Update Button Text
    unitToggle.textContent = currentUnit === "C"
        ? "Switch to °F"
        : "Switch to °C";
});

// Select Search Form Elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchMessage = document.getElementById("search-message");

// Handle Search Form Submission
searchForm.addEventListener("submit", function (event) {

    // Prevent Page Reload
    event.preventDefault();

    // Get City Name
    const city = cityInput.value.trim();

    // Validate Empty Input
    if (city === "") {
        searchMessage.textContent = "Please enter a city name.";
        searchMessage.style.color = "red";
        return;
    }

    // Update City Name
    sampleWeather.current.city = city;

    // Re-render Current Weather
    renderCurrent(sampleWeather.current);

    // Clear Message
    searchMessage.textContent = "";

    // Clear Input
    cityInput.value = "";
});