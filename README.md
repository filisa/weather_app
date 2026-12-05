# Weather App

A browser-based weather app. Search for a city or allow browser geolocation to
view current weather and a seven-day forecast. Weather data and city search use
the [Open-Meteo APIs](https://open-meteo.com/en/docs), and location names are
looked up with [BigDataCloud reverse geocoding](https://www.bigdatacloud.com/).

## Features

- Searches for cities as you type, with a short debounce to avoid sending a
  request for every keystroke.
- Displays matching cities in a dropdown. Long labels are shortened visually,
  and clicking outside the dropdown closes it.
- Shows current weather, temperature in Celsius, and wind speed in meters per
  second.
- Displays daily weather icons and high/low temperatures for the forecast.
- Shows `N/A` for individual forecast values that are missing or invalid,
  without hiding the other available values.
- Requests geolocation on page load, displays the detected place when available,
  and falls back to coordinates if reverse geocoding cannot find a name.
- Handles current-weather, forecast, and location errors separately.
- Caches weather-code descriptions for the duration of the page session.
- Includes a web app manifest.

## Getting Started

You need a modern browser and an internet connection. Serve the project over
HTTP so the browser can load JavaScript modules and `codes.json`. Geolocation
requires a secure context, such as HTTPS or `localhost`.

```bash
git clone https://github.com/filisa/weather_app.git
cd weather_app
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

You can also use the VS Code **Live Server** extension.

## Using the App

On page load, the app asks the browser for your location. If you grant
permission, it looks up the place name and loads its current weather and
forecast. If it cannot find a place name, it displays the coordinates instead.

To search for a city, type its name into the input field and select a result
from the dropdown. If no results are found, the dropdown displays a message.
Clicking outside the dropdown closes it. Starting a city search hides the
current-location label.

## Project Structure

```
weather_app/
├── components/
│   ├── chooseWeatherIcon.js   # Maps weather codes to icons
│   ├── citySearch.js          # Search input, dropdown, and selection
│   ├── currentWeather.js      # Current-weather rendering
│   ├── forecast.js            # Forecast fetching and rendering
│   ├── getLocation.js         # Browser geolocation and reverse lookup
│   └── getWeatherByCode.js    # Cached weather-code descriptions
├── services/
│   └── weatherApi.js          # City search and current-weather requests
├── src/
│   ├── data/codes.json        # Weather-code descriptions
│   └── images/                # Weather and app icons
├── index.html                 # App page
├── manifest.webmanifest       # Web app metadata
├── script.js                  # App setup and event wiring
└── styles.css                 # App styling
```

## How It Works

1. `script.js` connects the page to the city-search and geolocation components.
2. `citySearch.js` sends the entered name to the Open-Meteo Geocoding API and
   displays the returned city choices.
3. Selecting a city loads current weather and a daily forecast for its
   coordinates. Geolocation follows the same weather-loading flow after the
   browser provides coordinates.
4. Weather-code descriptions are loaded from `src/data/codes.json` and reused
   for subsequent lookups during the page session.
5. The app renders available values and displays `N/A` for missing or invalid
   forecast fields.

## Known Limitations

- Icon coverage is not complete for every weather code. Unmapped codes use a
  fallback icon.
- City search and weather data require an internet connection and availability
  of the respective external APIs.
- Geolocation depends on browser permission and a secure context.

## Credits

- Weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- Reverse geocoding by [BigDataCloud](https://www.bigdatacloud.com/)
- Created by [Margarita (filisa)](https://github.com/filisa)

## Data License

Open-Meteo data is licensed under
[Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).
