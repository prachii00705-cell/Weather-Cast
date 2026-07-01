
// ================= API =================

const API_KEY = "e162d817b6b94188bb244155263006";

const BASE_URL =
"https://api.weatherapi.com/v1";

// ================= DOM =================

const cityInput =
document.getElementById("cityInput");

const searchBtn =
document.getElementById("searchBtn");

const locationBtn =
document.getElementById("locationBtn");

const themeBtn =
document.getElementById("themeBtn");

const loading =
document.getElementById("loading");

const errorMessage =
document.getElementById("errorMessage");

const cityName =
document.getElementById("cityName");

const dateTime =
document.getElementById("dateTime");

const weatherIcon =
document.getElementById("weatherIcon");

const temperature =
document.getElementById("temperature");

const condition =
document.getElementById("condition");

const feelsLike =
document.getElementById("feelsLike");

const humidity =
document.getElementById("humidity");

const humidityProgress =
document.getElementById("humidityProgress");

const wind =
document.getElementById("wind");

const visibility =
document.getElementById("visibility");

const pressure =
document.getElementById("pressure");

const uv =
document.getElementById("uv");

const sunrise =
document.getElementById("sunrise");

const sunset =
document.getElementById("sunset");

const forecastCards =
document.getElementById("forecastCards");

const recentSearches =
document.getElementById("recentSearches");

const lastUpdated =
document.getElementById("lastUpdated");

// ================= STORAGE =================

const CACHE_TIME =
10 * 60 * 1000;

const CACHE_PREFIX =
"weather_";

const RECENT_KEY =
"recentCities";

const THEME_KEY =
"theme";

// ================= LOADING =================

function showLoading(){

    loading.style.display="block";

}

function hideLoading(){

    loading.style.display="none";

}

// ================= ERROR =================

function showError(msg){

    errorMessage.textContent=msg;

}

function clearError(){

    errorMessage.textContent="";

}

// ================= LAST UPDATED =================

function updateTime(){

    lastUpdated.textContent=
    new Date().toLocaleString();

}

// ================= CACHE =================

function saveCache(city,data){

    localStorage.setItem(

        CACHE_PREFIX+
        city.toLowerCase(),

        JSON.stringify({

            time:Date.now(),

            data:data

        })

    );

}

function getCache(city){

    const cache=
    JSON.parse(

        localStorage.getItem(

            CACHE_PREFIX+
            city.toLowerCase()

        )

    );

    if(!cache){

        return null;

    }

    if(

        Date.now()-cache.time

        < CACHE_TIME

    ){

        return cache.data;

    }

    return null;

}

// ================= RECENT =================

function getRecentCities(){

    return JSON.parse(

        localStorage.getItem(

            RECENT_KEY

        )

    ) || [];

}

function saveRecent(city){

    let cities=
    getRecentCities();

    cities=
    cities.filter(

        c=>c.toLowerCase()!=
        city.toLowerCase()

    );

    cities.unshift(city);

    cities=
    cities.slice(0,6);

    localStorage.setItem(

        RECENT_KEY,

        JSON.stringify(cities)

    );

}

function renderRecent(){

    recentSearches.innerHTML="";

    getRecentCities().forEach(

        city=>{

            const btn=
            document.createElement(
                "button"
            );

            btn.textContent=city;

            btn.onclick=()=>{

                cityInput.value=city;

                fetchWeather(city);

            };

            recentSearches
            .appendChild(btn);

        }

    );

}

// ================= THEME =================

function loadTheme(){

    if(

        localStorage.getItem(

            THEME_KEY

        )==="dark"

    ){

        document.body.classList
        .add("dark-theme");

        themeBtn.textContent="☀";

    }

}

themeBtn.addEventListener(

    "click",

    ()=>{

        document.body.classList
        .toggle("dark-theme");

        if(

            document.body.classList
            .contains("dark-theme")

        ){

            localStorage.setItem(

                THEME_KEY,

                "dark"

            );

            themeBtn.textContent="☀";

        }

        else{

            localStorage.setItem(

                THEME_KEY,

                "light"

            );

            themeBtn.textContent="🌙";

        }

    }

);

// ================= WEATHER BACKGROUND =================

function updateBackground(conditionText, isDay) {

    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rain",
        "snow",
        "night"
    );

    const weather =
        conditionText.toLowerCase();

    if (!isDay) {
        document.body.classList.add("night");
        return;
    }

    if (weather.includes("rain") ||
        weather.includes("drizzle") ||
        weather.includes("thunder")) {

        document.body.classList.add("rain");
    }

    else if (weather.includes("cloud")) {

        document.body.classList.add("cloudy");
    }

    else if (weather.includes("snow") ||
             weather.includes("ice")) {

        document.body.classList.add("snow");
    }

    else {

        document.body.classList.add("sunny");
    }

}

// ================= FETCH WEATHER =================

async function fetchWeather(city) {

    currentCity = city;

    clearError();

    showLoading();

    try {

        // Check Cache
        const cachedData = getCache(city);

        if (cachedData) {

            displayWeather(cachedData);
            displayForecast(cachedData);

            renderRecent();

            hideLoading();
            updateTime();
            updatePageTitle();

            return;
        }

        // Fetch API
        const response = await fetch(
            `${BASE_URL}/forecast.json?key=${API_KEY}&q=${city}&days=5&aqi=yes&alerts=no`
        );

        if (!response.ok) {

            const errorData = await response.json();
            throw new Error(errorData.error.message);

        }

        const data = await response.json();

        saveCache(city, data);

        saveRecent(city);

        renderRecent();

        displayWeather(data);

        displayForecast(data);

        animateIcon();

        updatePageTitle();

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        hideLoading();

        updateTime();

    }

}


// ================= DISPLAY WEATHER =================

function displayWeather(data) {

    const current =
        data.current;

    const location =
        data.location;

    cityName.textContent =
        `${location.name}, ${location.country}`;

    dateTime.textContent =
        location.localtime;

    weatherIcon.src =
        "https:" +
        current.condition.icon;

    weatherIcon.alt =
        current.condition.text;

    temperature.textContent =
        `${current.temp_c}°C`;

    condition.textContent =
        current.condition.text;

    feelsLike.textContent =
        `${current.feelslike_c}°C`;

    humidity.textContent =
        `${current.humidity}%`;

    humidityProgress.style.width =
        `${current.humidity}%`;

    wind.textContent =
        `${current.wind_kph} km/h`;

    visibility.textContent =
        `${current.vis_km} km`;

    pressure.textContent =
        `${current.pressure_mb} mb`;

    uv.textContent =
        current.uv;

    sunrise.textContent =
        data.forecast.forecastday[0].astro.sunrise;

    sunset.textContent =
        data.forecast.forecastday[0].astro.sunset;

    updateBackground(

        current.condition.text,

        current.is_day

    );

}

// ================= FORECAST =================

function displayForecast(data) {

    forecastCards.innerHTML = "";

    data.forecast.forecastday.forEach(day => {

        const date =
            new Date(day.date);

        const card =
            document.createElement("div");

        card.className =
            "forecast-card";

        card.innerHTML = `

            <h3>

                ${date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                )}

            </h3>

            <img
                src="https:${day.day.condition.icon}"
                alt="${day.day.condition.text}"
            >

            <p>

                ${day.day.avgtemp_c}°C

            </p>

            <p>

                ${day.day.condition.text}

            </p>

        `;

        forecastCards.appendChild(card);

    });

}

// ================= CURRENT LOCATION =================

async function fetchLocationWeather(lat, lon) {

    clearError();

    showLoading();

    try {

        const response = await fetch(

            `${BASE_URL}/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=5&aqi=yes&alerts=no`

        );

        if (!response.ok) {

            throw new Error(
                "Unable to fetch location weather."
            );

        }

        const data = await response.json();

        displayWeather(data);

        displayForecast(data);

        saveRecent(data.location.name);

        renderRecent();

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        hideLoading();

        updateTime();

    }

}

// ================= GEOLOCATION =================

function getCurrentLocation() {

    if (!navigator.geolocation) {

        showError(
            "Geolocation is not supported by your browser."
        );

        return;

    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        position => {

            const lat = position.coords.latitude;

            const lon = position.coords.longitude;

            fetchLocationWeather(lat, lon);

        },

        error => {

            hideLoading();

            switch (error.code) {

                case error.PERMISSION_DENIED:

                    showError(
                        "Location permission denied."
                    );

                    break;

                case error.POSITION_UNAVAILABLE:

                    showError(
                        "Location unavailable."
                    );

                    break;

                case error.TIMEOUT:

                    showError(
                        "Location request timed out."
                    );

                    break;

                default:

                    showError(
                        "Unable to retrieve location."
                    );

            }

        }

    );

}

// ================= SEARCH =================

function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {

        showError(
            "Please enter a city name."
        );

        return;

    }

    fetchWeather(city);

}

// ================= SEARCH BUTTON =================

searchBtn.addEventListener(

    "click",

    searchWeather

);

// ================= ENTER KEY =================

cityInput.addEventListener(

    "keypress",

    e => {

        if (e.key === "Enter") {

            e.preventDefault();

            searchWeather();

        }

    }

);

// ================= LOCATION BUTTON =================

locationBtn.addEventListener(

    "click",

    getCurrentLocation

);

// ================= NETWORK STATUS =================

window.addEventListener(

    "offline",

    () => {

        showError(
            "⚠ You are offline. Check your internet connection."
        );

    }

);

window.addEventListener(

    "online",

    () => {

        clearError();

    }

);

// ================= INITIAL LOAD =================

// Default city on first load

window.addEventListener(

    "load",

    () => {

        loadTheme();

        renderRecent();

        fetchWeather("London");

    }

);

let currentCity = "London";

// ================= REFRESH WEATHER =================

function refreshWeather(){

    if(currentCity){

        fetchWeather(currentCity);

    }

}

// ================= CLEAR RECENT SEARCHES =================

function clearRecentSearches(){

    localStorage.removeItem(RECENT_KEY);

    renderRecent();

}

// ================= CLEAR OLD CACHE =================

function clearExpiredCache(){

    Object.keys(localStorage).forEach(key=>{

        if(key.startsWith(CACHE_PREFIX)){

            const cache =
            JSON.parse(localStorage.getItem(key));

            if(!cache){

                localStorage.removeItem(key);

                return;

            }

            if(

                Date.now()-cache.time

                >

                CACHE_TIME

            ){

                localStorage.removeItem(key);

            }

        }

    });

}

// ================= FADE IN EFFECT =================

function fadeContainer(){

    const container =

    document.querySelector(".container");

    container.style.opacity="0";

    container.style.transform="translateY(20px)";

    setTimeout(()=>{

        container.style.transition=".5s";

        container.style.opacity="1";

        container.style.transform="translateY(0)";

    },100);

}

// ================= AUTO REFRESH =================

// Refresh weather every 10 minutes

setInterval(()=>{

    if(navigator.onLine){

        refreshWeather();

    }

},600000);

// ================= INITIAL CLEANUP =================

clearExpiredCache();

fadeContainer();

// ================= OPTIONAL REFRESH BUTTON =================

// If later you add

// <button id="refreshBtn">

// this code will work automatically

const refreshBtn =

document.getElementById("refreshBtn");

if(refreshBtn){

    refreshBtn.addEventListener(

        "click",

        refreshWeather

    );

}

// ================= WEATHER EMOJIS =================

function getWeatherEmoji(condition) {

    condition = condition.toLowerCase();

    if (condition.includes("sun") || condition.includes("clear")) return "☀️";
    if (condition.includes("cloud")) return "☁️";
    if (condition.includes("rain")) return "🌧️";
    if (condition.includes("storm") || condition.includes("thunder")) return "⛈️";
    if (condition.includes("snow")) return "❄️";
    if (condition.includes("mist") || condition.includes("fog")) return "🌫️";

    return "🌦️";
}

// ================= UPDATE PAGE TITLE =================

function updatePageTitle() {

    const emoji = getWeatherEmoji(condition.textContent);

    document.title =
        `${emoji} ${cityName.textContent} • ${temperature.textContent}`;

}

// ================= ANIMATE WEATHER ICON =================

function animateIcon() {

    weatherIcon.style.transform = "scale(0.85)";

    setTimeout(() => {

        weatherIcon.style.transform = "scale(1)";

    }, 250);

}

// ================= ACCESSIBILITY =================

cityInput.setAttribute(
    "aria-label",
    "Search city"
);

searchBtn.setAttribute(
    "aria-label",
    "Search Weather"
);

locationBtn.setAttribute(
    "aria-label",
    "Use Current Location"
);

themeBtn.setAttribute(
    "aria-label",
    "Toggle Dark Mode"
);

// ================= KEYBOARD SHORTCUT =================

// Ctrl + /

document.addEventListener("keydown", e => {

    if (e.ctrlKey && e.key === "/") {

        e.preventDefault();

        cityInput.focus();

    }

});

// ================= CONNECTION STATUS =================

window.addEventListener("offline", () => {

    showError("📡 Internet connection lost.");

});

window.addEventListener("online", () => {

    clearError();

    if (currentCity) {

        fetchWeather(currentCity);

    }

});

// ================= INITIALIZATION =================

function initializeApp() {

    loadTheme();

    renderRecent();

    clearExpiredCache();

    fadeContainer();

    fetchWeather("London");

}

initializeApp();

