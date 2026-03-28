const API_KEY = "c4cddecc022dcb0e4fef3a7866f96c66";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");
const eventLog = document.getElementById("eventLog");
const toggleBtn = document.getElementById("themeToggle");

// ================= LOG FUNCTION =================
function logStatus(msg, type = "sync") {
  const div = document.createElement("div");
  div.className = "log-entry";
  div.innerText = `[${type.toUpperCase()}] ${msg}`;
  eventLog.appendChild(div);
}

// ================= FETCH WEATHER =================
async function fetchWeather(city) {
  eventLog.innerHTML = "";

  logStatus("Sync Start");

  try {
    logStatus("Fetching data...", "async");

    Promise.resolve().then(() =>
      logStatus("Microtask executed", "async")
    );

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
    );

    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    setTimeout(() => logStatus("Macrotask executed", "async"), 0);

    // STEP 1: Display weather FIRST
    displayWeather(data);

    // STEP 2: Then show suggestion (FIXED)
    const weather = data.weather[0].main.toLowerCase();
    const temp = data.main.temp;
    showSuggestion(weather, temp);

    saveToHistory(city);

  } catch (err) {
    weatherResult.innerHTML = `<p style="color:red">${err.message}</p>`;
  }

  logStatus("Sync End");
}

// ================= DISPLAY WEATHER =================
function displayWeather(data) {
  const condition = data.weather[0].main.toLowerCase();

  updateBackground(condition);

  weatherResult.innerHTML = `
    <h2>${data.name}</h2>
    <p>${Math.round(data.main.temp)}°C</p>
    <p>${data.weather[0].description}</p>
    <p>💧 ${data.main.humidity}%</p>
    <p>💨 ${data.wind.speed} m/s</p>
  `;
}

// ================= SMART SUGGESTION =================
function showSuggestion(weather, temp) {
  let message = "";

  if (weather.includes("rain")) {
    message = "☔ Carry an umbrella";
  } else if (weather.includes("clear")) {
    message = "😎 Great day to go outside";
  } else if (weather.includes("cloud")) {
    message = "🌥️ Slightly cloudy, enjoy your day";
  }

  if (temp > 35) {
    message += " | 🔥 Stay hydrated";
  } else if (temp < 10) {
    message += " | ❄️ Wear warm clothes";
  }

  // Remove old suggestion
  const old = document.getElementById("suggestion");
  if (old) old.remove();

  const suggestionDiv = document.createElement("p");
  suggestionDiv.id = "suggestion";
  suggestionDiv.innerText = message;

  weatherResult.appendChild(suggestionDiv);
}

// ================= BACKGROUND =================
function updateBackground(weather) {
  let color = "#1a1a3a";

  if (weather.includes("clear")) color = "#f1c40f";
  else if (weather.includes("cloud")) color = "#7f8c8d";
  else if (weather.includes("rain")) color = "#2980b9";

  document.body.style.background = color;
}

// ================= HISTORY =================
function saveToHistory(city) {
  let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

  if (!history.includes(city)) {
    history.push(city);
    localStorage.setItem("weatherHistory", JSON.stringify(history));
    renderHistory();
  }
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

  historyList.innerHTML = history
    .map(
      (c) =>
        `<span class="chip" onclick="fetchWeather('${c}')">${c}</span>`
    )
    .join("");
}

// ================= CLEAR HISTORY =================
document.getElementById("clearHistory").addEventListener("click", () => {
  localStorage.removeItem("weatherHistory");
  renderHistory();
  logStatus("History Cleared");
});

// ================= GEO LOCATION =================
geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  logStatus("Fetching location...", "async");

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );

      const data = await res.json();

      displayWeather(data);

      const weather = data.weather[0].main.toLowerCase();
      const temp = data.main.temp;
      showSuggestion(weather, temp);

      saveToHistory(data.name);
    },
    () => alert("Location permission denied")
  );
});

// ================= SEARCH =================
searchBtn.addEventListener("click", () => {
  const city = cityInput.value;
  if (city) fetchWeather(city);
});

// ================= DARK MODE =================
toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    toggleBtn.innerText = "☀️";
  } else {
    toggleBtn.innerText = "🌙";
  }
});

// ================= INIT =================
window.onload = renderHistory;