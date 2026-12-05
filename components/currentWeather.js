import { chooseWeatherIcon } from "./chooseWeatherIcon.js";

export function renderData(
	temperature,
	weatherCode,
	weatherCondition,
	windSpeed,
	loader
) {
	const weatherConditionDiv = document.getElementById("weather_condition");
	const temperatureDiv = document.getElementById("temperature");
	const windDiv = document.getElementById("wind");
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

	loader.classList.add("hidden");
}
