export async function getWeatherByCode(code) {
	const response = await fetch("src/data/codes.json");
	const parsed = await response.json();
	return parsed[code.toString()];
}
