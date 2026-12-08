const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");

// Search form submit hone par city ka weather load karein
form.addEventListener("submit", function (event) {
  event.preventDefault();
  searchCity(cityInput.value.trim());
});

// Popular city button click hone par us city ka weather load karein
document.querySelectorAll(".city-button").forEach(function (button) {
  button.addEventListener("click", function () {
    searchCity(button.dataset.city);
  });
});

async function searchCity(city) {
  if (!city) {
    message.textContent = "Shehar ka naam likhein.";
    return;
  }

  message.textContent = "Weather load ho raha hai...";
  weatherCard.classList.remove("show");

  try {
    // City name se latitude aur longitude dhoondhein
    const geoUrl =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("City search abhi kaam nahi kar rahi.");
    }

    const geoData = await geoResponse.json();

    // Search results mein pehle India ka shehar dhoondhein
    const place = geoData.results?.find(function (result) {
      return result.country_code === "IN";
    });

    if (!place) {
      throw new Error("India ka yeh shehar nahi mila. Naam check karein.");
    }

    // Coordinates se current weather mangayein
    await getWeather(place);
  } catch (error) {
    message.textContent = error.message || "Weather load nahi hua.";
  }
}

async function getWeather(place) {
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${place.latitude}` +
    `&longitude=${place.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`;

  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error("Weather data nahi mil saka. Dobara try karein.");
  }

  const data = await response.json();
  const current = data.current;

  document.getElementById("cityName").textContent =
    `${place.name}, ${place.admin1 || place.country}`;

  document.getElementById("temperature").textContent =
    `${Math.round(current.temperature_2m)}°C`;

  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;

  document.getElementById("wind").textContent =
    `${Math.round(current.wind_speed_10m)} km/h`;

  document.getElementById("feelsLike").textContent =
    `${Math.round(current.apparent_temperature)}°C`;

  document.getElementById("condition").textContent =
    getCondition(current.weather_code);

  weatherCard.classList.add("show");
  message.textContent = "";
}

// API ke weather code ko padhne layak naam dein
function getCondition(code) {
  const conditions = {
    0: "Saaf aasman",
    1: "Zyada tar saaf",
    2: "Kuch baadal",
    3: "Baadal chhaye hain",
    45: "Kohra",
    48: "Kohra",
    51: "Halki boonda-baandi",
    53: "Boonda-baandi",
    55: "Tez boonda-baandi",
    61: "Halki baarish",
    63: "Baarish",
    65: "Tez baarish",
    71: "Halki barf",
    73: "Barf",
    75: "Tez barf",
    80: "Baarish ki bauchhar",
    81: "Baarish ki bauchhar",
    82: "Tez bauchhar",
    95: "Aandhi ke saath bijli"
  };

  return conditions[code] || "Mausam ki jaankari";
}

// Page khulte hi Delhi ka weather dikhayein
searchCity("Delhi");