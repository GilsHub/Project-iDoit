// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompleted = document.getElementById('clearCompleted');
const filterTabs = document.querySelectorAll('.tab');
const currentDate = document.getElementById('currentDate');
const darkModeToggle = document.getElementById('darkModeToggle');
const currentTimeEl = document.getElementById('currentTime');
const locationEl = document.getElementById('location');
const temperatureEl = document.getElementById('temperature');
const weatherIconEl = document.querySelector('.weather-icon');
const appMenuBtn = document.getElementById('appMenuBtn');
const dropdownMenu = document.getElementById('dropdownMenu');

// State
let todos = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    displayDate();
    renderTodos();
    loadDarkMode();
    updateTime();
    setInterval(updateTime, 1000);
    getLocationAndWeather();
});

// Display current date
function displayDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('ko-KR', options);
}

// Load todos from localStorage
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// Save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Add new todo
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        todoInput.focus();
        return;
    }

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(newTodo);
    saveTodos();
    renderTodos();

    todoInput.value = '';
    todoInput.focus();
}

// Delete todo
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// Toggle todo completion
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

// Clear completed todos
function clearCompletedTodos() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

// Get filtered todos
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// Update todo count
function updateCount() {
    const activeTodos = todos.filter(todo => !todo.completed).length;
    todoCount.textContent = `${activeTodos} ${activeTodos === 1 ? 'task' : 'tasks'} left`;
}

// Render todos
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>${currentFilter === 'completed' ? '완료된 할 일이 없습니다' : '할 일이 없습니다'}</p>
                <small>새로운 할 일을 추가해보세요!</small>
            </div>
        `;
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input
                    type="checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="toggleTodo(${todo.id})"
                >
                <label onclick="toggleTodo(${todo.id})">${todo.text}</label>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">Delete</button>
            </li>
        `).join('');
    }

    updateCount();
}

// Set active filter
function setFilter(filter) {
    currentFilter = filter;

    filterTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.filter === filter) {
            tab.classList.add('active');
        }
    });

    renderTodos();
}

// Event Listeners
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

clearCompleted.addEventListener('click', clearCompletedTodos);

filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        setFilter(tab.dataset.filter);
    });
});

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
                // OpenWeatherMap API (무료)
                const apiKey = ''; // API 키가 필요합니다

                // API 키 없이 기본 위치 정보만 표시
                const geoResponse = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
                );
                const geoData = await geoResponse.json();

                const city = geoData.address.city || geoData.address.town || geoData.address.village || 'Unknown';
                locationEl.textContent = city;

                // API 키가 있다면 날씨 정보도 가져올 수 있습니다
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
                    // API 키가 없을 때 기본 표시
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
