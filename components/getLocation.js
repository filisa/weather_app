export async function getLocation({
	locationStatus,
	loader,
	isCitySearchStarted,
	getLocationName,
	currentLocation,
	sendAnApiCallForSpecificCity,
	weatherDiv,
	getForecast,
	text
}) {
	if (!("geolocation" in navigator)) {
		locationStatus.textContent =
			"Geolocation is not available in this browser.";
	} else {
		locationStatus.textContent = "Getting your location...";
		loader.classList.remove("hidden");
		navigator.geolocation.getCurrentPosition(
			async (position) => {
				if (isCitySearchStarted()) {
					loader.classList.add("hidden");
					return;
				}
				const { latitude, longitude } = position.coords;
				let locationName;
				try {
					locationName = await getLocationName(latitude, longitude);
				} catch (error) {
					console.error("Could not determine city from location:", error);
				}
				if (isCitySearchStarted()) {
					loader.classList.add("hidden");
					return;
				}
				currentLocation.textContent = locationName
					? `Your current location: ${locationName}`
					: `Your current location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
				currentLocation.classList.remove("hidden");
				currentLocation.classList.add("location");
				const loaded = await sendAnApiCallForSpecificCity(
					latitude,
					longitude,
					locationName || "your location",
					{ text, locationStatus, loader }
				);
				if (loaded) {
					weatherDiv.classList.remove("hidden");
				}
				await getForecast({
					latitude,
					longitude,
					locationStatus,
					loader,
					text
				});
			},
			(error) => {
				loader.classList.add("hidden");
				if (error.code === error.PERMISSION_DENIED) {
					locationStatus.textContent =
						"Location permission was denied. Allow location access in your browser to see local weather.";
				} else if (error.code === error.POSITION_UNAVAILABLE) {
					locationStatus.textContent = "Your location could not be determined.";
				} else if (error.code === error.TIMEOUT) {
					locationStatus.textContent =
						"The location request timed out. Please try again.";
				} else {
					locationStatus.textContent =
						"Could not get your location. Please try again.";
				}
			},
			{ timeout: 10000 }
		);
	}
}

export async function getLocationName(latitude, longitude) {
	const params = new URLSearchParams({
		latitude: latitude.toString(),
		longitude: longitude.toString(),
		localityLanguage: "en"
	});
	const response = await fetch(
		`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`
	);
	if (!response.ok) {
		throw new Error(`Reverse geocoding failed: ${response.status}`);
	}
	const result = await response.json();
	return (
		result.locality ||
		result.city ||
		result.principalSubdivision ||
		result.countryName
	);
}
