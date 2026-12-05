let weatherCodesPromise;

export async function getWeatherByCode(code) {
	if (!weatherCodesPromise) {
		weatherCodesPromise = fetch("src/data/codes.json")
			.then((response) => {
				if (!response.ok) {
					throw new Error(`Could not load weather codes: ${response.status}`);
				}
				return response.json();
			})
			.catch((error) => {
				weatherCodesPromise = undefined;
				throw error;
			});
	}

	const weatherCodes = await weatherCodesPromise;
	return weatherCodes[code.toString()];
}
