import { getLocation } from "./components/getLocation.js";
import { getForecast } from "./components/forecast.js";
import { chooseWeatherIcon } from "./components/chooseWeatherIcon.js";
import { getWeatherByCode } from "./components/getWeatherByCode.js";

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
		//check that we get not null or undefined from the api. Only finite numbers. Checking if it's truthy is not enough.
		let temperature = result.current.temperature_2m;
		//temperature can be negative or 0
		if (!Number.isFinite(temperature)) {
			throw new Error("Temperature is missing or invalid");
		}
		temperature = Math.round(temperature);
		//wind speed can be 0, but cannot be negative
		let windSpeed = result.current.wind_speed_10m;

		if (!Number.isFinite(windSpeed) || windSpeed < 0) {
			throw new Error("Wind speed is missing or invalid");
		}
		windSpeed = Math.round(windSpeed);
		const weatherCondition = await getWeatherByCode(
			result.current.weather_code
		);
		renderData(
			temperature,
			result.current.weather_code,
			weatherCondition,
			windSpeed
		);
		text.textContent = `The current temperature in ${name} is ${temperature}° Celsius, the wind speed is ${windSpeed}m/s. ${weatherCondition}`;
		locationStatus.textContent = "";
		return true;
	} catch (error) {
		console.error("Could not load weather data:", error);
		locationStatus.textContent =
			"Could not load weather data. Please try again.";
		locationStatus.classList.add("error");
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
	image.alt = "an icon representing the weather conditions";
	const text = document.createElement("span");
	text.classList.add("text");
	weatherConditionDiv.appendChild(image);
	text.textContent = weatherCondition;
	weatherConditionDiv.appendChild(text);
	chooseWeatherIcon(image, weatherCode);
	//the part where the wind speed is rendered
	windDiv.textContent = "";
	const windInfo = document.createElement("h2");
	windInfo.textContent = `${windSpeed} m/s`;
	windInfo.classList.add("wind_info");
	windDiv.appendChild(windInfo);

	const windText = document.createElement("span");
	windText.classList.add("text");
	windDiv.appendChild(windText);
	windText.textContent = "Wind";

	//the part where temperature is rendered
	temperatureDiv.textContent = "";
	const temperatureInfo = document.createElement("h2");
	temperatureInfo.textContent = `${temperature}°C`;
	temperatureInfo.classList.add("temperature_info");
	temperatureDiv.appendChild(temperatureInfo);

	const temperatureText = document.createElement("span");
	temperatureText.classList.add("text");
	temperatureDiv.appendChild(temperatureText);
	loader.classList.add("hidden");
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
		weatherDiv.classList.remove("hidden");
		await getForecast({
			latitude: city.latitude,
			longitude: city.longitude,
			locationStatus,
			loader,
			text
		});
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

getLocation({
	locationStatus,
	loader,
	isCitySearchStarted: () => citySearchStarted,
	getLocationName,
	currentLocation,
	sendAnApiCallForSpecificCity,
	weatherDiv,
	getForecast,
	text
});
