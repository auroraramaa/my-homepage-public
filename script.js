document.addEventListener("DOMContentLoaded", function () {
  loadSavedSettings();
  setupSaveButton();
  setupChatButton();
  setupTodoButton();
  loadAllWidgets();
});

function loadSavedSettings() {
  document.getElementById("weatherApiKey").value = localStorage.getItem("weatherApiKey") || "";
  document.getElementById("ollamaApiKey").value = localStorage.getItem("ollamaApiKey") || "";
  document.getElementById("cityInput").value = localStorage.getItem("city") || "Helsinki";
  document.getElementById("todoApiUrl").value = localStorage.getItem("todoApiUrl") || "https://todo-api-public-project1-rahti.2.rahtiapp.fi";
  document.getElementById("todoApiKey").value = localStorage.getItem("todoApiKey") || "test123";
}

function setupSaveButton() {
  const saveButton = document.getElementById("saveSettingsBtn");

  saveButton.addEventListener("click", function () {
    const weatherKey = document.getElementById("weatherApiKey").value.trim();
    const ollamaKey = document.getElementById("ollamaApiKey").value.trim();
    const city = document.getElementById("cityInput").value.trim();
    const todoApiUrl = document.getElementById("todoApiUrl").value.trim();
    const todoApiKey = document.getElementById("todoApiKey").value.trim();

    localStorage.setItem("weatherApiKey", weatherKey);
    localStorage.setItem("ollamaApiKey", ollamaKey);
    localStorage.setItem("city", city);
    localStorage.setItem("todoApiUrl", todoApiUrl);
    localStorage.setItem("todoApiKey", todoApiKey);

    document.getElementById("settingsMessage").innerHTML = "Inställningar sparade!";
    loadAllWidgets();
  });
}

function setupChatButton() {
  const chatButton = document.getElementById("sendChatBtn");
  const chatInput = document.getElementById("chatInput");

  chatButton.addEventListener("click", function () {
    sendChatMessage();
  });

  chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      sendChatMessage();
    }
  });
}

function loadAllWidgets() {
  loadCityCard();
  loadWeather();
  loadCurrency();
  loadJoke();
  loadAdvice();
  loadTodos();
}

function loadCityCard() {
  const city = localStorage.getItem("city") || "Helsinki";
  document.getElementById("cityCard").innerHTML = `${city}, FI`;
}

function showError(elementId, message) {
  document.getElementById(elementId).innerHTML = `<p class="error">${message}</p>`;
}

function getWeatherIcon(weatherCode) {
  if (weatherCode === 0) return "☀️";
  if (weatherCode === 1 || weatherCode === 2) return "🌤️";
  if (weatherCode === 3) return "☁️";
  if (weatherCode === 45 || weatherCode === 48) return "🌫️";
  if (weatherCode >= 51 && weatherCode <= 67) return "🌦️";
  if (weatherCode >= 71 && weatherCode <= 77) return "❄️";
  if (weatherCode >= 80 && weatherCode <= 82) return "🌧️";
  if (weatherCode >= 95) return "⛈️";
  return "☁️";
}

function getWeatherText(weatherCode) {
  if (weatherCode === 0) return "clear sky";
  if (weatherCode === 1) return "mainly clear";
  if (weatherCode === 2) return "partly cloudy";
  if (weatherCode === 3) return "overcast clouds";
  if (weatherCode === 45 || weatherCode === 48) return "fog";
  if (weatherCode >= 51 && weatherCode <= 67) return "drizzle / rain";
  if (weatherCode >= 71 && weatherCode <= 77) return "snow";
  if (weatherCode >= 80 && weatherCode <= 82) return "rain showers";
  if (weatherCode >= 95) return "thunderstorm";
  return "cloudy";
}

async function loadWeather() {
  const widget = document.getElementById("weatherWidget");
  const title = document.getElementById("weatherTitle");
  const city = localStorage.getItem("city") || "Helsinki";

  title.innerHTML = `Weather in ${city}`;
  widget.innerHTML = "Loading weather...";

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=sv&format=json`
    );

    if (!geoResponse.ok) {
      throw new Error("Kunde inte hitta stad");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Staden hittades inte");
    }

    const place = geoData.results[0];
    const lat = place.latitude;
    const lon = place.longitude;

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`
    );

    if (!weatherResponse.ok) {
      throw new Error("Kunde inte hämta väder");
    }

    const weatherData = await weatherResponse.json();

    const temperature = Math.round(weatherData.current.temperature_2m);
    const wind = Math.round(weatherData.current.wind_speed_10m);
    const weatherCode = weatherData.current.weather_code;

    const icon = getWeatherIcon(weatherCode);
    const text = getWeatherText(weatherCode);

    widget.innerHTML = `
      <div class="weather-row">
        <div class="weather-icon">${icon}</div>
        <div class="weather-info">
          <div>${temperature}°C, vind ${wind} km/h</div>
          <div>${text}</div>
        </div>
      </div>
    `;
  } catch (error) {
    console.log("Weather error:", error);
    showError("weatherWidget", "Fel vid hämtning av väderdata.");
  }
}

async function loadCurrency() {
  const widget = document.getElementById("currencyWidget");
  widget.innerHTML = "Laddar valuta...";

  try {
    const response = await fetch("https://open.er-api.com/v6/latest/EUR");

    if (!response.ok) {
      throw new Error("Kunde inte hämta valuta");
    }

    const data = await response.json();

    widget.innerHTML = `
      <ul class="currency-list">
        <li>SEK: ${data.rates.SEK}</li>
        <li>GBP: ${data.rates.GBP}</li>
        <li>USD: ${data.rates.USD}</li>
        <li>BTC: -</li>
      </ul>
    `;
  } catch (error) {
    console.log("Currency error:", error);
    showError("currencyWidget", "Fel vid hämtning av valuta.");
  }
}

async function loadJoke() {
  const widget = document.getElementById("jokeWidget");
  widget.innerHTML = "Laddar skämt...";

  try {
    const response = await fetch("https://official-joke-api.appspot.com/random_joke");

    if (!response.ok) {
      throw new Error("Joke API error");
    }

    const data = await response.json();

    widget.innerHTML = `
      <div class="joke-text">
        <div><strong>${data.setup}</strong></div>
        <div>- ${data.punchline}</div>
      </div>
    `;
  } catch (error) {
    console.log("Joke error:", error);
    showError("jokeWidget", "Fel vid hämtning av skämt.");
  }
}

async function loadAdvice() {
  const widget = document.getElementById("adviceWidget");
  widget.innerHTML = "Laddar råd...";

  try {
    const response = await fetch("https://api.adviceslip.com/advice");

    if (!response.ok) {
      throw new Error("Advice API error");
    }

    const data = await response.json();

    widget.innerHTML = `
      <div class="advice-text">${data.slip.advice}</div>
    `;
  } catch (error) {
    console.log("Advice error:", error);
    showError("adviceWidget", "Fel vid hämtning av råd.");
  }
}

async function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const output = document.getElementById("chatResponse");
  const apiKey = localStorage.getItem("ollamaApiKey");
  const message = input.value.trim();

  if (!apiKey) {
    output.innerHTML = "Saknar Ollama API key i settings.";
    return;
  }

  if (message === "") {
    output.innerHTML = "Skriv en fråga först.";
    return;
  }

  output.innerHTML = "Tänker...";

  try {
    const response = await fetch("https://fip-86-50-229-119.kaj.poutavm.fi/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        model: "qwen3.5:9b",
        prompt: message,
        stream: false
      })
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error("Chat API error");
    }

    const data = JSON.parse(text);
    output.innerHTML = data.response || "Inget svar kom tillbaka.";
  } catch (error) {
    console.log("Chat error:", error);
    output.innerHTML = "Fel vid kontakt med chatbot.";
  }
}function getTodoApiUrl() {
  return localStorage.getItem("todoApiUrl") || "https://todo-api-public-project1-rahti.2.rahtiapp.fi";
}

function getTodoApiKey() {
  return localStorage.getItem("todoApiKey") || "test123";
}

function setupTodoButton() {
  document.getElementById("addTodoBtn").addEventListener("click", function () {

    addTodo();
  });
}

async function loadTodos() {
  const list = document.getElementById("todoList");
  list.innerHTML = "Laddar todos...";

  try {
    const response = await fetch(`${getTodoApiUrl()}/todos`, {
      headers: {
        "x-api-key": getTodoApiKey()
      }
    });

    const todos = await response.json();
    list.innerHTML = "";

    todos.forEach(function (todo) {
      const li = document.createElement("li");
      li.className = "todo-item";

      const text = document.createElement("span");
      text.textContent = todo.title;

      if (todo.done) {
        text.className = "todo-done";
      }

      const badge = document.createElement("span");
      badge.textContent = todo.category_name;
      badge.className = "category-badge " + todo.category_name.toLowerCase();

      const left = document.createElement("div");
      left.className = "todo-text-area";
      left.appendChild(text);
      left.appendChild(badge);

      const checkButton = document.createElement("button");
      checkButton.textContent = "✓";
      checkButton.className = "icon-btn check-btn";
      checkButton.onclick = function () {
        markTodoDone(todo.id);
      };

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "✕";
      deleteButton.className = "icon-btn x-btn";

      deleteButton.onclick = function () {
  {
    deleteTodo(todo.id);
  }
};

      const right = document.createElement("div");
      right.className = "todo-actions";
      right.appendChild(checkButton);
      right.appendChild(deleteButton);

      li.appendChild(left);
      li.appendChild(right);
      list.appendChild(li);
    });
  } catch (error) {
    list.innerHTML = "Kunde inte ladda todos.";
  }
}

  async function addTodo() {
    const title = document.getElementById("todoInput").value.trim();
    const categoryId = document.getElementById("todoCategory").value;

    if (categoryId === "") {
  alert("Choose a category first.");
  return;
}

    await fetch(`${getTodoApiUrl()}/todos?title=${encodeURIComponent(title)}&category_id=${categoryId}`, {
      method: "POST",
      headers: {
        "x-api-key": getTodoApiKey()
      }
    });

    document.getElementById("todoInput").value = "";
    loadTodos();
  }

  async function markTodoDone(id) {
    await fetch(`${getTodoApiUrl()}/todos/${id}`, {
      method: "PUT",
      headers: {
        "x-api-key": getTodoApiKey()
      }
    });

    loadTodos();
  }

  async function deleteTodo(id) {
    await fetch(`${getTodoApiUrl()}/todos/${id}`, {
      method: "DELETE",
      headers: {
        "x-api-key": getTodoApiKey()
      }
    });

    loadTodos();
  }