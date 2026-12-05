import { chooseWeatherIcon } from "./chooseWeatherIcon.js";

export async function getForecast({ latitude, longitude }) {
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min`;
	try {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}
		const result = await response.json();
		const daily = result?.daily;
		if (!daily || typeof daily !== "object") {
			throw new Error("Forecast response is missing daily data");
		}

		const daysArray = Array.isArray(daily.time) ? daily.time : [];
		const temperatureMaxArray = Array.isArray(daily.temperature_2m_max)
			? daily.temperature_2m_max
			: [];
		const temperatureMinArray = Array.isArray(daily.temperature_2m_min)
			? daily.temperature_2m_min
			: [];
		const weatherConditionsArray = Array.isArray(daily.weather_code)
			? daily.weather_code
			: [];
		const forecastLength = Math.max(
			daysArray.length,
			temperatureMaxArray.length,
			temperatureMinArray.length,
			weatherConditionsArray.length
		);
		if (forecastLength === 0) {
			throw new Error("Forecast response contains no daily values");
		}
		const forecastDays = Array.from(
			{ length: forecastLength },
			(_, index) => daysArray[index]
		);

		getDataFromAllArrays(
			temperatureMaxArray,
			temperatureMinArray,
			forecastDays,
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

export function getDataFromAllArrays(
	temperatureMaxArray,
	temperatureMinArray,
	daysArray,
	weatherConditionsArray
) {
	const forecastContainer = document.querySelector("#next_week_forecast__days");
	forecastContainer.replaceChildren();

	for (let i = 0; i < daysArray.length; i++) {
		const temperatureMax = temperatureMaxArray[i];
		const temperatureMin = temperatureMinArray[i];
		const day = daysArray[i];
		const weatherCode = weatherConditionsArray[i];

		const card = document.createElement("div");
		card.classList.add("day");

		const dayElement = document.createElement("p");
		dayElement.classList.add("forecast_day");
		dayElement.textContent =
			typeof day === "string" && day.trim() ? day : "N/A";

		let weatherElement;
		if (Number.isFinite(weatherCode)) {
			const image = document.createElement("img");
			image.classList.add("forecast_picture");
			image.alt = `Weather code: ${weatherCode}`;
			chooseWeatherIcon(image, weatherCode);
			weatherElement = image;
		} else {
			weatherElement = document.createElement("p");
			weatherElement.classList.add("forecast_condition");
			weatherElement.textContent = "N/A";
		}

		const highestTemperature = document.createElement("p");
		highestTemperature.classList.add("forecast_high_temperature");
		highestTemperature.textContent = Number.isFinite(temperatureMax)
			? `${Math.round(temperatureMax)}°C`
			: "N/A";

		const lowestTemperature = document.createElement("p");
		lowestTemperature.classList.add("forecast_low_temperature");
		lowestTemperature.textContent = Number.isFinite(temperatureMin)
			? `${Math.round(temperatureMin)}°C`
			: "N/A";

		card.append(
			dayElement,
			weatherElement,
			highestTemperature,
			lowestTemperature
		);
		forecastContainer.appendChild(card);
	}
}
