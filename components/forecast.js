import { chooseWeatherIcon } from "./chooseWeatherIcon.js";
import { getWeatherByCode } from "./getWeatherByCode.js";

export async function getForecast({ latitude, longitude }) {
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min`;
	try {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		const result = await response.json();
		const temperatureMaxArray = result.daily.temperature_2m_max;
		const temperatureMinArray = result.daily.temperature_2m_min;
		const daysArray = result.daily.time; //date
		const weatherConditionsArray = result.daily.weather_code;
		await getDataFromAllArrays(
			temperatureMaxArray,
			temperatureMinArray,
			daysArray,
			weatherConditionsArray
		);
		return true;
	} catch (error) {
		console.error("Could not load forecast data:", error);
		const forecastContainer = document.querySelector(
			"#next_week_forecast__days"
		);
		forecastContainer.replaceChildren();
		const errorMessage = document.createElement("p");
		errorMessage.className = "forecast-error";
		errorMessage.classList.add("error");
		errorMessage.setAttribute("role", "alert");
		errorMessage.textContent = "Could not load the forecast. Please try again.";
		forecastContainer.appendChild(errorMessage);
		return false;
	}
}

export async function getDataFromAllArrays(
	temperatureMaxArray,
	temperatureMinArray,
	daysArray,
	weatherConditionsArray
) {
	const forecastContainer = document.querySelector("#next_week_forecast__days");
	forecastContainer.replaceChildren();

	for (let i = 0; i < daysArray.length; i++) {
		const temperatureMax = Math.round(temperatureMaxArray[i]);
		const temperatureMin = Math.round(temperatureMinArray[i]);
		const day = daysArray[i];
		const weatherCode = weatherConditionsArray[i];
		const weatherDescription = await getWeatherByCode(weatherCode);

		const card = document.createElement("div");
		card.classList.add("day");

		const dayElement = document.createElement("p");
		dayElement.classList.add("forecast_day");
		dayElement.textContent = day;

		const image = document.createElement("img");
		image.classList.add("forecast_picture");
		image.alt = weatherDescription;
		chooseWeatherIcon(text, image, weatherCode);

		const highestTemperature = document.createElement("p");
		highestTemperature.classList.add("forecast_high_temperature");
		highestTemperature.textContent = `${temperatureMax}°C`;

		const lowestTemperature = document.createElement("p");
		lowestTemperature.classList.add("forecast_low_temperature");
		lowestTemperature.textContent = `${temperatureMin}°C`;

		card.append(dayElement, image, highestTemperature, lowestTemperature);
		forecastContainer.appendChild(card);
	}
}
