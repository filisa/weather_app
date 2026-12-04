import { chooseWeatherIcon } from "./chooseWeatherIcon.js";

export async function getForecast({
	latitude,
	longitude,
	locationStatus,
	loader,
	text
}) {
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
		getDataFromAllArrays(
			temperatureMaxArray,
			temperatureMinArray,
			daysArray,
			weatherConditionsArray,
			0
		);
		// return (
		// 	temperatureMaxArray,
		// 	temperatureMinArray,
		// 	daysArray,
		// 	weatherConditionsArray
		// );
	} catch (error) {
		console.error("Could not load weather data:", error);
		locationStatus.textContent =
			"Could not load weather data. Please try again.";
		loader.classList.add("hidden");
		text.textContent = "";
		return false;
	}
}

export async function getDataFromAllArrays(
	temperatureMaxArray,
	temperatureMinArray,
	daysArray,
	weatherConditionsArray,
	index
) {
	let temperatureMax = temperatureMaxArray[index];
	let temperatureMin = temperatureMinArray[index];
	let day = daysArray[index];
	async function getWeatherByCode(code) {
		const response = await fetch("src/data/codes.json");
		const parsed = await response.json();
		return parsed[code.toString()];
	}
	const weatherIcon = chooseWeatherIcon(weatherConditionsArray);
	const weatherCondition = weatherIcon();
	await getWeatherByCode(result.current.weather_code);
	document.querySelector("#next_week_forecast").innerHtml = `   
                        <div class="day">
                            <p class="forecast_day" id="next_week_forecast__today__day">${day}</p>
                            <image
                                src="${weatherCondition}"
                                id="next_week_forecast__weather"
                                class="forecast_picture"
                            ></image>

                            <p
                                id="next_week_forecast__highest-temperature"
                                class="forecast_high_temperature"
                            >
                                ${temperatureMax}
                            </p>

                            <p
                                id="next_week_forecast__lowest-temperature"
                                class="forecast_low_temperature"
                            >
                                ${temperatureMin}
                            </p>
                    </div>`;
}

document.querySelector("#next_week_forecast").innerHtml = `Imhere`;
