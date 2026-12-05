import { getWeatherByCode } from "../components/getWeatherByCode.js";
import { renderData } from "../components/currentWeather.js";

//this one takes the name of the city that user entered,
// and searches the coordinates of this place
export async function searchCity(input) {
	const params = new URLSearchParams({ name: input });
	const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;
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

//this one takes whatever coordinates the searchCity got
// and gets weather data
export async function sendAnApiCallForSpecificCity(
	latitude,
	longitude,
	name,
	{ text, locationStatus, loader }
) {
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
			windSpeed,
			loader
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
