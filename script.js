const input = document.querySelector("input");
const button = document.querySelector("button");

const weatherSection = document.querySelector(".c2 .up");
const historySection = document.querySelector(".down");
const consoleBox = document.querySelector(".out");

const HISTORY_KEY = "cities";
const MAX_HISTORY_ITEMS = 10;

function clearConsoleBox() {
    consoleBox.textContent = "";
}

function logToConsoleBox(message) {
    console.log(message);
    if (consoleBox.textContent) {
        consoleBox.textContent += "\n" + message;
    } else {
        consoleBox.textContent = message;
    }
}

function readHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("[localStorage] Failed to parse history", err);
        return [];
    }
}

function writeHistory(history) {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (err) {
        console.error("[localStorage] Failed to save history", err);
    }
}

function saveHistory(city) {
    const trimmed = city.trim();
    if (!trimmed) return;

    let history = readHistory();

    history = history.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase()
    );

    history.unshift(trimmed);

    if (history.length > MAX_HISTORY_ITEMS) {
        history.length = MAX_HISTORY_ITEMS;
    }

    writeHistory(history);
    showHistory();
}

function renderWeather(city, temp, weather) {
    weatherSection.innerHTML = `
<h2>Weather Info</h2>
<p>City : ${city}</p>
<p>Temperature : ${temp} °C</p>
<p>Condition : ${weather}</p>
`;
}

function renderError(message) {
    weatherSection.innerHTML = `
<h2>Weather Info</h2>
<p style="color:red">${message}</p>
`;
}

function showHistory() {
    const history = readHistory();

    historySection.innerHTML = "<h2>Search History</h2>";

    if (!history.length) {
        const p = document.createElement("p");
        p.textContent = "No previous searches yet.";
        p.style.fontSize = "0.85rem";
        historySection.appendChild(p);
        return;
    }

    history.forEach((city) => {
        const btn = document.createElement("button");
        btn.textContent = city;
        btn.style.margin = "4px";
        btn.onclick = () => {
            input.value = city;
            runSearch(city);
        };
        historySection.appendChild(btn);
    });
}

async function getWeather(cityFromHistory) {
    logToConsoleBox("[ASYNC] Start fetching");

    const city = (cityFromHistory ?? input.value).trim();

    if (!city) {
        consoleBox.innerText = "Enter city name";
        renderError("Please enter a city name first.");
        return;
    }

    try {
        const response = await fetch(`https://wttr.in/${city}?format=j1`);

        if (!response.ok) {
            throw new Error("Network error: " + response.status);
        }

        const data = await response.json();
        logToConsoleBox("[ASYNC] Data received");

        if (!data.current_condition || !data.current_condition[0]) {
            throw new Error("Unexpected API response");
        }

        const temp = data.current_condition[0].temp_C;
        const weather = data.current_condition[0].weatherDesc[0].value;

        renderWeather(city, temp, weather);

        saveHistory(city);
    } catch (error) {
        console.error("[async] Error occurred", error);
        logToConsoleBox("Error fetching weather");
        renderError("City not found or network error. Please try again.");
    } finally {
        console.log("getWeather() finished");
    }
}

function runSearch(cityFromHistory) {
    clearConsoleBox();
    logToConsoleBox("Sync Start");

    Promise.resolve().then(() => {
        logToConsoleBox("Promise.then (Microtask)");
    });

    setTimeout(() => {
        logToConsoleBox("setTimeout (Macrotask)");
    }, 0);

    getWeather(cityFromHistory);

    logToConsoleBox("Sync End");
}

button.addEventListener("click", () => {
    runSearch();
});

showHistory();