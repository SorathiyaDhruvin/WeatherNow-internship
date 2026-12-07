// ==========================================
// 1. GET CITY COORDINATES
// ==========================================

async function getCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch city coordinates.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}


// ==========================================
// 2. GET WEATHER DATA
// ==========================================

async function getWeather(lat, lon) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}


// ==========================================
// 3. FORMAT WEATHER DATA
// ==========================================

function formatWeatherData(city, data) {

    const current = {
        city: city,
        temperature: data.current.temperature_2m,
        condition: String(data.current.weather_code),
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m
    };

    const daily = data.daily.time.map((date, index) => {

        return {
            day: new Date(date).toLocaleDateString("en-IN", {
                weekday: "short"
            }),

            condition: String(data.daily.weather_code[index]),

            max: data.daily.temperature_2m_max[index],

            min: data.daily.temperature_2m_min[index]
        };

    });

    return {
        current: current,
        daily: daily
    };
}


// ==========================================
// 4. GLOBAL VARIABLES
// ==========================================

let currentUnit = "C";

let currentWeatherData = null;

// Load saved cities from localStorage
let savedCities = JSON.parse(
    localStorage.getItem("savedCities")
) || [];


// ==========================================
// 5. SELECT HTML ELEMENTS
// ==========================================

const saveCityBtn = document.getElementById("save-city-btn");

const cityName = document.getElementById("city-name");

const weatherIcon = document.getElementById("weather-icon");

const currentTemp = document.getElementById("current-temp");

const weatherCondition = document.getElementById("weather-condition");

const humidity = document.getElementById("humidity");

const windSpeed = document.getElementById("wind-speed");

const forecastContainer = document.getElementById("forecast-container");

const unitToggle = document.getElementById("unit-toggle");

const searchForm = document.getElementById("search-form");

const cityInput = document.getElementById("city-input");

const searchMessage = document.getElementById("search-message");

// Saved cities container
const savedCitiesContainer = document.getElementById(
    "saved-cities-container"
);
// Remove existing duplicate cities
savedCities = savedCities.filter((city, index, array) =>
    index === array.findIndex(
        item => item.name.toLowerCase() === city.name.toLowerCase()
    )
);

// Update localStorage
localStorage.setItem(
    "savedCities",
    JSON.stringify(savedCities)
);

// ==========================================
// 6. WEATHER EMOJI
// ==========================================

function getWeatherEmoji(code) {

    switch (Number(code)) {

        case 0:
            return "☀️";

        case 1:
            return "🌤️";

        case 2:
            return "⛅";

        case 3:
            return "☁️";

        case 45:
        case 48:
            return "🌫️";

        case 51:
        case 53:
        case 55:
        case 56:
        case 57:
            return "🌦️";

        case 61:
        case 63:
        case 65:
        case 66:
        case 67:
            return "🌧️";

        case 71:
        case 73:
        case 75:
        case 77:
            return "❄️";

        case 80:
        case 81:
        case 82:
            return "🌦️";

        case 85:
        case 86:
            return "🌨️";

        case 95:
        case 96:
        case 99:
            return "⛈️";

        default:
            return "🌤️";
    }
}


// ==========================================
// 7. WEATHER DESCRIPTION
// ==========================================

function getWeatherDescription(code) {

    code = Number(code);

    if (code === 0) return "Clear Sky";

    if (code === 1) return "Mainly Clear";

    if (code === 2) return "Partly Cloudy";

    if (code === 3) return "Overcast";

    if (code === 45 || code === 48) return "Fog";

    if (code >= 51 && code <= 57) return "Drizzle";

    if (code >= 61 && code <= 67) return "Rain";

    if (code >= 71 && code <= 77) return "Snow";

    if (code >= 80 && code <= 82) return "Rain Showers";

    if (code === 85 || code === 86) return "Snow Showers";

    if (code >= 95 && code <= 99) return "Thunderstorm";

    return "Unknown";
}


// ==========================================
// 8. TEMPERATURE CONVERSION
// ==========================================

function toFahrenheit(celsius) {

    return Math.round((celsius * 9 / 5) + 32);
}


// ==========================================
// 9. RENDER CURRENT WEATHER
// ==========================================

function renderCurrent(data) {

    cityName.textContent = data.city;

    weatherIcon.textContent = getWeatherEmoji(data.condition);

    weatherCondition.textContent = getWeatherDescription(
        data.condition
    );

    const temperature = currentUnit === "C"
        ? Math.round(data.temperature)
        : toFahrenheit(data.temperature);

    currentTemp.textContent = `${temperature}°${currentUnit}`;

    humidity.textContent = `Humidity: ${data.humidity}%`;

    windSpeed.textContent = `Wind Speed: ${data.windSpeed} km/h`;
}


// ==========================================
// 10. RENDER FORECAST
// ==========================================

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

            <p>${getWeatherDescription(day.condition)}</p>

            <p class="forecast-temp">
                ${maxTemp}°${currentUnit} / ${minTemp}°${currentUnit}
            </p>

        `;

        forecastContainer.appendChild(forecastCard);
    });
}


// ==========================================
// 11. CELSIUS / FAHRENHEIT TOGGLE
// ==========================================

unitToggle.addEventListener("click", function () {

    currentUnit = currentUnit === "C" ? "F" : "C";

    if (currentWeatherData) {

        renderCurrent(currentWeatherData.current);

        renderForecast(currentWeatherData.daily);
    }

    unitToggle.textContent = currentUnit === "C"
        ? "Switch to °F"
        : "Switch to °C";
});


// ==========================================
// 12. SEARCH CITY
// ==========================================

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        searchMessage.textContent = "Please enter a city name.";

        searchMessage.style.color = "red";

        return;
    }

    try {

        searchMessage.textContent = "Loading...";

        const coordinates = await getCoordinates(city);

        if (!coordinates) {

            searchMessage.textContent = "City not found.";

            return;
        }

        const weatherData = await getWeather(
            coordinates.latitude,
            coordinates.longitude
        );

        currentWeatherData = formatWeatherData(
            coordinates.name,
            weatherData
        );

        // Store coordinates
        currentWeatherData.latitude = coordinates.latitude;

        currentWeatherData.longitude = coordinates.longitude;

        renderCurrent(currentWeatherData.current);

        renderForecast(currentWeatherData.daily);

        searchMessage.textContent = "";

        cityInput.value = "";

    } catch (error) {

        console.error(error);

        searchMessage.textContent =
            "Unable to fetch weather. Please try again.";

    }
});


// ==========================================
// 13. SAVE CITY
// ==========================================

saveCityBtn.addEventListener("click", function () {

    if (!currentWeatherData) {

        alert("Please search for a city first.");

        return;
    }

    const city = {

        name: currentWeatherData.current.city,

        latitude: currentWeatherData.latitude,

        longitude: currentWeatherData.longitude
    };

    // Prevent duplicate cities
    const alreadySaved = savedCities.some(
        savedCity =>
            savedCity.name.toLowerCase() === city.name.toLowerCase()
    );

    if (alreadySaved) {

        alert(`${city.name} is already saved!`);

        return;
    }

    savedCities.push(city);

    // Save to localStorage
    localStorage.setItem(
        "savedCities",
        JSON.stringify(savedCities)
    );

    // Update saved cities display
    renderSavedCities();

    alert(`${city.name} saved successfully!`);
});


// ==========================================
// 14. DISPLAY SAVED CITIES
// ==========================================

// Display Saved Cities
function renderSavedCities() {

    savedCitiesContainer.innerHTML = "";

    if (savedCities.length === 0) {
        savedCitiesContainer.textContent = "No saved cities yet.";
        return;
    }

    savedCities.forEach((city, index) => {

        const chip = document.createElement("div");
        chip.classList.add("saved-city-chip");

        // City name button
        const cityButton = document.createElement("button");
        cityButton.classList.add("load-city");
        cityButton.textContent = city.name;
        cityButton.type = "button";

        cityButton.addEventListener("click", function () {
            loadSavedCity(city);
        });

        // Remove button
        const removeButton = document.createElement("button");
        removeButton.classList.add("remove-city");
        removeButton.textContent = "×";
        removeButton.type = "button";
        removeButton.setAttribute("aria-label", `Remove ${city.name}`);

        removeButton.addEventListener("click", function () {

            savedCities.splice(index, 1);

            localStorage.setItem(
                "savedCities",
                JSON.stringify(savedCities)
            );

            renderSavedCities();

        });

        chip.appendChild(cityButton);
        chip.appendChild(removeButton);

        savedCitiesContainer.appendChild(chip);
    });
}


// ==========================================
// 15. LOAD SAVED CITY WEATHER
// ==========================================

async function loadSavedCity(city) {

    try {

        searchMessage.textContent = "Loading...";

        const weatherData = await getWeather(
            city.latitude,
            city.longitude
        );

        currentWeatherData = formatWeatherData(
            city.name,
            weatherData
        );

        currentWeatherData.latitude = city.latitude;

        currentWeatherData.longitude = city.longitude;

        renderCurrent(currentWeatherData.current);

        renderForecast(currentWeatherData.daily);

        searchMessage.textContent = "";

    } catch (error) {

        console.error(error);

        searchMessage.textContent =
            "Unable to fetch weather. Please try again.";

    }
}


// ==========================================
// 16. INITIALIZE SAVED CITIES
// ==========================================

renderSavedCities();