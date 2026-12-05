import { getLocation } from "./components/getLocation.js";
import { getForecast } from "./components/forecast.js";
import { sendAnApiCallForSpecificCity } from "./services/weatherApi.js";
import { getLocationName } from "./components/getLocation.js";
import { citySearch } from "./components/citySearch.js";

const inputField = document.getElementById("input_field");
const text = document.getElementById("text");
const weatherDiv = document.getElementById("weather_div");
const dropdownSuggestionsDiv = document.getElementById(
	"dropdown_suggestions_div"
);
const locationStatus = document.getElementById("location_status");
const currentLocation = document.getElementById("current_location");

const loader = document.getElementById("loader");
loader.classList.add("hidden");
weatherDiv.classList.add("hidden");
dropdownSuggestionsDiv.classList.add("hidden");
let citySearchStarted = false;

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

inputField.addEventListener("input", citySearch);
