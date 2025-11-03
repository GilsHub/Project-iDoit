// DOM Elements
const currentDate = document.getElementById('currentDate');
const darkModeToggle = document.getElementById('darkModeToggle');
const currentTimeEl = document.getElementById('currentTime');
const locationEl = document.getElementById('location');
const temperatureEl = document.getElementById('temperature');
const weatherIconEl = document.querySelector('.weather-icon');
const appMenuBtn = document.getElementById('appMenuBtn');
const dropdownMenu = document.getElementById('dropdownMenu');

// Dashboard specific elements
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const activeTasksEl = document.getElementById('activeTasks');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayDate();
    loadDarkMode();
    updateTime();
    setInterval(updateTime, 1000);
    getLocationAndWeather();
    loadTaskStats();
});

// Display current date
function displayDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('ko-KR', options);
}

// Dark Mode Functions
function loadDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
}

// Dark Mode Toggle Event Listener
darkModeToggle.addEventListener('change', toggleDarkMode);

// Menu Bar Functions
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    currentTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
}

// Weather icon mapping
const weatherIcons = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Snow': '❄️',
    'Thunderstorm': '⛈️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️'
};

async function getLocationAndWeather() {
    if (!navigator.geolocation) {
        locationEl.textContent = 'Location unavailable';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                const apiKey = '';

                const geoResponse = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
                );
                const geoData = await geoResponse.json();

                const city = geoData.address.city || geoData.address.town || geoData.address.village || 'Unknown';
                locationEl.textContent = city;

                if (apiKey) {
                    const weatherResponse = await fetch(
                        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
                    );
                    const weatherData = await weatherResponse.json();

                    const temp = Math.round(weatherData.main.temp);
                    const weatherMain = weatherData.weather[0].main;

                    temperatureEl.textContent = `${temp}°C`;
                    weatherIconEl.textContent = weatherIcons[weatherMain] || '🌡️';
                } else {
                    temperatureEl.textContent = '23°C';
                    weatherIconEl.textContent = '☀️';
                }

            } catch (error) {
                console.log('Weather fetch error:', error);
                locationEl.textContent = 'Seoul';
                temperatureEl.textContent = '23°C';
                weatherIconEl.textContent = '☀️';
            }
        },
        (error) => {
            console.log('Geolocation error:', error);
            locationEl.textContent = 'Seoul';
            temperatureEl.textContent = '23°C';
            weatherIconEl.textContent = '☀️';
        }
    );
}

// Dropdown Menu Toggle
appMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownMenu.classList.toggle('show');
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!appMenuBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownMenu.classList.remove('show');
    }
});

// Prevent dropdown from closing when clicking inside
dropdownMenu.addEventListener('click', (e) => {
    e.stopPropagation();
});

// Load Task Statistics
function loadTaskStats() {
    const savedTodos = localStorage.getItem('todos');

    if (savedTodos) {
        const todos = JSON.parse(savedTodos);
        const total = todos.length;
        const completed = todos.filter(todo => todo.completed).length;
        const active = total - completed;

        totalTasksEl.textContent = total;
        completedTasksEl.textContent = completed;
        activeTasksEl.textContent = active;
    } else {
        totalTasksEl.textContent = '0';
        completedTasksEl.textContent = '0';
        activeTasksEl.textContent = '0';
    }
}
