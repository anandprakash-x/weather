const cityInput = document.querySelector(".city-input");
const searchBtn = document.querySelector(".search-btn");

const weatherInfo = document.querySelector(".weather-info");
const searchCitySection = document.querySelector(".search-city");
const notFoundSection = document.querySelector(".not-found");

const countryTxt = document.querySelector(".country-txt");
const currentDateTxt = document.querySelector(".current-date-txt");
const tempTxt = document.querySelector(".temp-txt");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");

const weatherSummaryImg = document.querySelector(".weather-summary-img");
const forecastContainer = document.querySelector(".forecast-items-container");

const API_KEY ="6971d09423fc7ffe9f79dae19af9c87b"; 

// ================= DATE FUNCTION =================
function getCurrentDate() {
    const date = new Date();
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        day: "2-digit",
        month: "short",
    });
}

// ================= WEATHER ICON =================
function getWeatherIcon(condition) {
    condition = condition.toLowerCase();

    if (condition.includes("cloud")) return "image/clouds.svg";
    if (condition.includes("rain")) return "image/rain.svg";
    if (condition.includes("clear")) return "image/clear.svg";
    if (condition.includes("thunder")) return "image/thunderstorm.svg";
    if (condition.includes("snow")) return "image/snow.svg";

    return "image/clouds.svg";
}

// ================= FETCH WEATHER =================
async function fetchWeather(city) {
    try {
        // CURRENT WEATHER
        const weatherResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
        );

        if (!weatherResponse.ok) throw new Error("City not found");

        const weatherData = await weatherResponse.json();

        // 5 DAY FORECAST
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );

        const forecastData = await forecastResponse.json();

        updateCurrentWeather(weatherData);
        updateForecast(forecastData);

    } catch (error) {
        showNotFound();
    }
}

// ================= UPDATE CURRENT WEATHER =================
function updateCurrentWeather(data) {
    const {
        name,
        main: { temp, humidity },
        weather,
        wind,
    } = data;

    countryTxt.textContent = name;
    currentDateTxt.textContent = getCurrentDate();
    tempTxt.textContent = `${Math.round(temp)}°C`;
    conditionTxt.textContent = weather[0].main;
    humidityValueTxt.textContent = `${humidity}%`;
    windValueTxt.textContent = `${wind.speed} km/h`;

    weatherSummaryImg.src = getWeatherIcon(weather[0].main);

    weatherInfo.style.display = "flex";
    searchCitySection.style.display = "none";
    notFoundSection.style.display = "none";
}

// ================= UPDATE FORECAST =================
function updateForecast(data) {
    forecastContainer.innerHTML = "";

    // Get one forecast per day (12:00 PM data)
    const dailyForecast = data.list
        .filter(item => item.dt_txt.includes("12:00:00"))
        .slice(0, 5);

    dailyForecast.forEach(item => {
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short"
        });

        const temp = Math.round(item.main.temp);
        const condition = item.weather[0].main;
        const icon = getWeatherIcon(condition);

        const forecastItem = document.createElement("div");
        forecastItem.classList.add("forecast-item");

        forecastItem.innerHTML = `
            <h5 class="forecast-item-date regular-text">${day}</h5>
            <img src="${icon}" class="forecast-item-img">
            <h5 class="forecast-item-temp">${temp}°C</h5>
        `;

        forecastContainer.appendChild(forecastItem);
    });
}

// ================= NOT FOUND =================
function showNotFound() {
    weatherInfo.style.display = "none";
    searchCitySection.style.display = "none";
    notFoundSection.style.display = "flex";
}

// ================= EVENTS =================
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city !== "") {
        fetchWeather(city);
    }
});

cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        const city = cityInput.value.trim();
        if (city !== "") {
            fetchWeather(city);
        }
    }
});