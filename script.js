const inputField = document.getElementById("input_field");
const text = document.getElementById("text");
const weatherConditionDiv = document.getElementById("weather_condition");
const weatherDiv = document.getElementById("weather_div");
const temperatureDiv = document.getElementById("temperature");
const windDiv = document.getElementById("wind");
const dropdownSuggestionsDiv = document.getElementById(
	"dropdown_suggestions_div"
);
const main = document.getElementById("main");
const locationStatus = document.getElementById("location_status");
const currentLocation = document.getElementById("current_location");

const loader = document.getElementById("loader");
loader.classList.add("hidden");
weatherDiv.classList.add("hidden");
dropdownSuggestionsDiv.classList.add("hidden");
let delayForTyping;
let citySearchStarted = false;

//if you start typing in input field it will start looking for cities
inputField.addEventListener("input", async function () {
	text.textContent = "";
	citySearchStarted = true;
	clearTimeout(delayForTyping);
	currentLocation.classList.add("hidden");
	const errorMessage = document.querySelector(".error-message");
	if (errorMessage) {
		main.removeChild(errorMessage);
	}
	locationStatus.textContent = "";
	weatherDiv.classList.add("hidden");
	delayForTyping = setTimeout(async () => {
		if (inputField.value.length === 0) {
			//add warning message here 'enter the name of the city first!
			return;
		}
		loader.classList.remove("hidden");
		try {
			const cities = await searchCity();
			if (cities) {
				showDropdownList(cities);
			} else {
				dropdownSuggestionsDiv.textContent = "Nothing found, try again.";
			}
		} catch {
			renderErrorMessage();
		}
		loader.classList.add("hidden");
	}, 400);
});

function renderErrorMessage() {
	const errorMessage = document.createElement("span");
	errorMessage.textContent = "Error: something went wrong, try again";
	errorMessage.classList.add("error-message");
	main.appendChild(errorMessage);
}
function showDropdownList(citiesList) {
	dropdownSuggestionsDiv.classList.remove("hidden");
	dropdownSuggestionsDiv.textContent = "";
	if (!citiesList) {
		dropdownSuggestionsDiv.textContent = "Nothing found, try again.";
		loader.classList.add("hidden");
	}
	citiesList.forEach((item) => {
		createSearchResult(item);
	});
}

async function searchCity() {
	const url = `https://geocoding-api.open-meteo.com/v1/search?name=${inputField.value}`;
	try {
		const response = await fetch(url);

		if (!response.ok) {
			console.log("response not ok");
			throw new Error(`Response status: ${response.status}`);
		}
		const result = await response.json();
		return result.results;
	} catch (error) {
		console.error("No response");
		throw error;
	}
}

async function sendAnApiCallForSpecificCity(latitude, longitude, name) {
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&models=metno_seamless&current=weather_code,temperature_2m,wind_speed_10m&forecast_days=1&wind_speed_unit=ms`;
	try {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		const result = await response.json();
		const temperature = Math.round(result.current.temperature_2m);
		const windSpeed = Math.round(result.current.wind_speed_10m);
		const weatherCondition = await getWeatherByCode(
			result.current.weather_code
		);
		renderData(
			temperature,
			result.current.weather_code,
			weatherCondition,
			windSpeed
		);
		console.log(weatherCondition);
		text.textContent = `The current temperature in ${name} is ${temperature}° Celsius, the wind speed is ${windSpeed}m/s. ${weatherCondition}`;
		locationStatus.textContent = "";
		return true;
	} catch (error) {
		console.error("Could not load weather data:", error);
		locationStatus.textContent =
			"Could not load weather data. Please try again.";
		loader.classList.add("hidden");
		text.textContent = "";
		return false;
	}
}

function renderData(temperature, weatherCode, weatherCondition, windSpeed) {
	//the part where the weather image is rendered
	weatherConditionDiv.textContent = "";
	const image = document.createElement("img");
	image.classList.add("weather_image");
	const text = document.createElement("span");
	text.classList.add("text");
	weatherConditionDiv.appendChild(image);
	text.textContent = weatherCondition;
	weatherConditionDiv.appendChild(text);
	switch (weatherCode) {
		case 0:
		case 1:
			image.src = "images/sun.svg";
			break;
		case 2:
		case 3:
			image.src = "images/cloudy.svg";
			break;
		case 45:
			image.src = "images/fog.svg";
			break;
		case 51:
			image.src = "images/rainy.svg";
			break;
		case 71:
		case 73:
		case 75:
		case 77:
		case 85:
		case 86:
			image.src = "images/snow.svg";
			break;
		case 95:
		case 96:
		case 97:
		case 99:
			image.src = "images/thunder.svg";
			break;
		default:
			image.src = "images/progress.svg";
			console.log("No weather data. ");
	}
	//the part where the wind speed is rendered
	windDiv.textContent = "";
	const windInfo = document.createElement("p");
	windInfo.textContent = `${windSpeed} m/s`;
	windInfo.classList.add("wind_info");
	windDiv.appendChild(windInfo);

	const windText = document.createElement("span");
	windText.classList.add("text");
	windDiv.appendChild(windText);
	windText.textContent = "Wind";

	//the part where temperature is rendered
	temperatureDiv.textContent = "";
	const temperatureInfo = document.createElement("p");
	temperatureInfo.textContent = `${temperature}°C`;
	temperatureInfo.classList.add("temperature_info");
	temperatureDiv.appendChild(temperatureInfo);

	const temperatureText = document.createElement("span");
	temperatureText.classList.add("text");
	temperatureDiv.appendChild(temperatureText);
	loader.classList.add("hidden");
}

async function getWeatherByCode(code) {
	const response = await fetch("./codes.json");
	const parsed = await response.json();
	return parsed[code.toString()];
}

function createSearchResult(city) {
	const div = document.createElement("div");
	div.classList.add("location_div");
	dropdownSuggestionsDiv.appendChild(div);
	const cityEl = document.createElement("button");
	cityEl.classList.add("city_button");
	cityEl.id = `${city.id}`;
	cityEl.textContent = `${city.name}, ${city.country}`;
	div.appendChild(cityEl);
	const btn = document.getElementById(`${city.id}`);
	btn.addEventListener("click", async function () {
		citySearchStarted = true;
		inputField.value = city.name;
		currentLocation.classList.add("hidden");
		loader.classList.remove("hidden");
		dropdownSuggestionsDiv.classList.add("hidden");
		const loaded = await sendAnApiCallForSpecificCity(
			city.latitude,
			city.longitude,
			city.name
		);
		if (loaded) {
			weatherDiv.classList.remove("hidden");
		}
	});
}

async function getLocationName(latitude, longitude) {
	const params = new URLSearchParams({
		latitude: latitude.toString(),
		longitude: longitude.toString(),
		localityLanguage: "en"
	});
	const response = await fetch(
		`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`
	);
	if (!response.ok) {
		throw new Error(`Reverse geocoding failed: ${response.status}`);
	}
	const result = await response.json();
	return (
		result.locality ||
		result.city ||
		result.principalSubdivision ||
		result.countryName
	);
}

if (!("geolocation" in navigator)) {
	locationStatus.textContent = "Geolocation is not available in this browser.";
} else {
	locationStatus.textContent = "Getting your location...";
	loader.classList.remove("hidden");
	navigator.geolocation.getCurrentPosition(
		async (position) => {
			if (citySearchStarted) {
				loader.classList.add("hidden");
				return;
			}
			const { latitude, longitude } = position.coords;
			let locationName;
			try {
				locationName = await getLocationName(latitude, longitude);
			} catch (error) {
				console.error("Could not determine city from location:", error);
			}
			if (citySearchStarted) {
				loader.classList.add("hidden");
				return;
			}
			currentLocation.textContent = locationName
				? `Your current location: ${locationName}`
				: `Your current location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
			currentLocation.classList.remove("hidden");
			currentLocation.classList.add("location");
			const loaded = await sendAnApiCallForSpecificCity(
				latitude,
				longitude,
				locationName || "your location"
			);
			if (loaded) {
				weatherDiv.classList.remove("hidden");
			}
		},
		(error) => {
			loader.classList.add("hidden");
			if (error.code === error.PERMISSION_DENIED) {
				locationStatus.textContent =
					"Location permission was denied. Allow location access in your browser to see local weather.";
			} else if (error.code === error.POSITION_UNAVAILABLE) {
				locationStatus.textContent = "Your location could not be determined.";
			} else if (error.code === error.TIMEOUT) {
				locationStatus.textContent =
					"The location request timed out. Please try again.";
			} else {
				locationStatus.textContent =
					"Could not get your location. Please try again.";
			}
		},
		{ timeout: 10000 }
	);
}
