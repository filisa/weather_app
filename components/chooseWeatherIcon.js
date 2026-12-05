export function chooseWeatherIcon(text, image, weatherCode) {
	switch (weatherCode) {
		case 0:
		case 1:
			image.src = "/src/images/sun.svg";
			break;
		case 2:
		case 3:
			image.src = "/src/images/cloudy.svg";
			break;
		case 45:
			image.src = "/src/images/fog.svg";
			break;
		case 51:
			image.src = "/src/images/rainy.svg";
			break;
		case 71:
		case 73:
		case 75:
		case 77:
		case 85:
		case 86:
			image.src = "/src/images/snow.png";
			break;
		case 95:
		case 96:
		case 97:
		case 99:
			image.src = "/src/images/thunder.svg";
			break;
		default:
			image.src = "src/images/error.svg";
			text.textContent = "no data";
			console.log("No weather data. ");
	}
}
