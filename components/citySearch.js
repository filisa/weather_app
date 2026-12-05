import { searchCity } from "../services/weatherApi.js";
import { sendAnApiCallForSpecificCity } from "../services/weatherApi.js";
import { getForecast } from "./forecast.js";
const inputField = document.getElementById("input_field");
const text = document.getElementById("text");
const weatherDiv = document.getElementById("weather_div");
const dropdownSuggestionsDiv = document.getElementById(
	"dropdown_suggestions_div"
);
const dropdown = document.getElementById("dropdown");
const main = document.getElementById("main");
const locationStatus = document.getElementById("location_status");
const currentLocation = document.getElementById("current_location");

const loader = document.getElementById("loader");
loader.classList.add("hidden");
weatherDiv.classList.add("hidden");
dropdownSuggestionsDiv.classList.add("hidden");
let delayForTyping;
let citySearchStarted = false;
let searchRequestId = 0;

document.addEventListener("pointerdown", (event) => {
	if (!dropdown.contains(event.target)) {
		clearTimeout(delayForTyping);
		searchRequestId++;
		dropdownSuggestionsDiv.classList.add("hidden");
	}
});

export function citySearch() {
	//if you start typing in input field it will start looking for cities
	text.textContent = "";
	citySearchStarted = true;
	clearTimeout(delayForTyping);
	const requestId = ++searchRequestId;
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
			const cities = await searchCity(inputField.value);
			if (requestId !== searchRequestId) {
				return;
			}
			showDropdownList(cities);
		} catch {
			if (requestId === searchRequestId) {
				renderErrorMessage();
			}
		} finally {
			if (requestId === searchRequestId) {
				loader.classList.add("hidden");
			}
		}
	}, 400);
}

export function renderErrorMessage() {
	const errorMessage = document.createElement("span");
	errorMessage.textContent = "Error: something went wrong, try again";
	errorMessage.classList.add("error-message");
	main.appendChild(errorMessage);
}
export function showDropdownList(citiesList) {
	dropdownSuggestionsDiv.classList.remove("hidden");
	dropdownSuggestionsDiv.textContent = "";
	if (!Array.isArray(citiesList) || citiesList.length === 0) {
		dropdownSuggestionsDiv.textContent = "Nothing found, try again.";
		return;
	}
	citiesList.forEach((item) => {
		createSearchResult(item);
	});
}

export function createSearchResult(city) {
	const div = document.createElement("div");
	div.classList.add("location_div");
	dropdownSuggestionsDiv.appendChild(div);
	const cityEl = document.createElement("button");
	cityEl.classList.add("city_button");
	cityEl.id = `${city.id}`;
	const cityLabel = `${city.name}, ${city.country}`;
	cityEl.textContent =
		cityLabel.length > 29 ? `${cityLabel.slice(0, 26)}...` : cityLabel;
	cityEl.title = cityLabel;
	cityEl.setAttribute("aria-label", cityLabel);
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
			city.name,
			{ text, locationStatus, loader }
		);

		if (loaded) {
			weatherDiv.classList.remove("hidden");
		}
		await getForecast({
			latitude: city.latitude,
			longitude: city.longitude,
			locationStatus,
			loader,
			text
		});
	});
}
