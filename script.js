// WeatherNow - Week 1
// Static Weather Dashboard

console.log("WeatherNow Dashboard Loaded Successfully!");

// Select HTML Elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");

// Handle Search Form
searchForm.addEventListener("submit", function (event) {

    // Prevent page reload
    event.preventDefault();

    // Get city name
    const cityName = cityInput.value.trim();

    // Validate empty input
    if (cityName === "") {
        alert("Please enter a city name!");
        return;
    }

    // Week 1: Display sample message
    alert("City search functionality will be implemented in Week 2!");

});