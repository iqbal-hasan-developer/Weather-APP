const btnSearch = document.getElementById("btnSearch");
const textSearch = document.getElementById("textSearch");

const ddlunits = document.getElementById("ddlunits");
let cityName, countryName; 
const dvCityCountry = document.getElementById("dvCityCountry");
const dvCurrDate = document.getElementById("dvCurrDate");
const pFeelsLike = document.getElementById("pFeelsLike");
const pHumidity = document.getElementById("pHumidity");
const pWind = document.getElementById("pWind");
const pPrecipitation = document.getElementById("pPrecipitation");
const dvCurrTemp = document.getElementById("dvCurrTemp");

// Daily forecast
const dvDayTitle = document.querySelectorAll(".dvDayTitle");
const dailyDayHigh = document.querySelectorAll(".dailyDayHigh");
const dailyDayLow = document.querySelectorAll(".dailyDayLow");

// hourly forecast
const hourlyIcons = document.querySelectorAll(".hourly-hour-icon");
const hourlyTimes = document.querySelectorAll(".hourly-hour-time");
const hourlyTemps = document.querySelectorAll(".hourly-hour-temp");

let globalWeatherData = null;

// Loading current location
function getUserLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          console.log("User location:", lat, lon);
          reverseGeocode(lat, lon); // Convert coordinates to city name
          getWeatherData(lat, lon);
        },
        (error) => {
          console.warn("Geolocation not allowed or failed:", error.message);
          // fallback to a default city if location access denied
          getGeoDataByName("Dhaka");
        }
      );
    } else {
      console.warn("Geolocation not supported by this browser.");
      getGeoDataByName("Dhaka"); // fallback
    }
  }

  async function reverseGeocode(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      console.log("Reverse geocode:", data);
  
      const city = data.address.city || data.address.town || data.address.village || "Unknown";
      const country = data.address.country_code?.toUpperCase() || "??";
  
      dvCityCountry.textContent = `${city}, ${country}`;
  
      const dateOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        weekday: 'long',
      };
      dvCurrDate.textContent = new Intl.DateTimeFormat("en-US", dateOptions).format(new Date());
    } catch (err) {
      console.error("Reverse geocoding error:", err.message);
    }
  }
  
  async function getGeoDataByName(search) {
    const url = `https://nominatim.openstreetmap.org/search?q=${search}&format=jsonv2&addressdetails=1`;
    try {
      const response = await fetch(url);
      const result = await response.json();
      let lat = result[0].lat;
      let lon = result[0].lon;
  
      loadLocationData(result);
      getWeatherData(lat, lon);
    } catch (error) {
      console.error("Error loading default location:", error.message);
    }
  }
  


async function getGeoData() {
    let search = textSearch.value;
    const url = `https://nominatim.openstreetmap.org/search?q=${search}&format=jsonv2&addressdetails=1`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        console.log(result);

        let lat = result[0].lat;
        let lon = result[0].lon;

        loadLocationData(result);
        getWeatherData(lat, lon);
    } catch (error) {
        console.error(error.message);
    }
 }
 function loadLocationData(locationData) {
    let location = locationData[0].address;
    cityName = location.city;
    countryName = location.country_code.toUpperCase();

    let dateOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        weekday: 'long',
    };

    let date = new Intl.DateTimeFormat("en-US", dateOptions).format(new Date());
    
    console.log(location);
    console.log(cityName, countryName, date);  
    
    dvCityCountry.textContent = `${cityName}, ${countryName}`;
    dvCurrDate.textContent = date;
    
 }


async function getWeatherData(lat, lon) {

    let tempUnit = "celsius";
        let windUnit = "kmh";
        let precipUnit = "mm";

    if (ddlunits.value == "F") {
        tempUnit = "fahrenheit";
        windUnit = "mph";
        precipUnit = "inch";
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=${tempUnit}&wind_speed_unit=${windUnit}&precipitation_unit=${precipUnit}&timezone=auto`;




    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        console.log(result);

        loadWeatherData(result);

    } catch (error) {
        console.error(error.message);
    }
 }

 function loadWeatherData(weather) {
    console.log(weather);

    globalWeatherData = weather;

    // apparent temperature from the latest hourly entry
    const apparentTemp = weather.hourly?.apparent_temperature?.[0];

    const feelsLike = apparentTemp !== undefined ? Math.round(apparentTemp) : "N/A";
    pFeelsLike.textContent = `${feelsLike}°`;

    // current weather temperature
    const currentTemp = weather.current_weather?.temperature;

    const roundedCurrent = currentTemp !== undefined ? Math.round(currentTemp) : null;
    const roundedApparent = apparentTemp !== undefined ? Math.round(apparentTemp) : null;

    dvCurrTemp.textContent = apparentTemp
        ? `${roundedApparent}°`
        : `${roundedCurrent  ?? "N/A"}°`;

        // Humidity
        pHumidity.textContent = weather.hourly.relative_humidity_2m[0];    

        //Wind speed
        pWind.textContent = weather.current_weather.windspeed;

        //Precipitation
        pPrecipitation.textContent = weather.hourly.precipitation[0];


        getDailyForecast(weather);
        getHourlyForecast(weather);
}
 
getUserLocation();

//  daily forecast
function getDailyForecast(weather) {
    const dailyIcons = document.querySelectorAll(".daily-day-icon");

    dailyDayHigh.forEach((day, index) => {
        day.textContent = Math.round(weather.daily.temperature_2m_max[index]);
    });

    dailyDayLow.forEach((day, index) => {
        day.textContent = Math.round(weather.daily.temperature_2m_min[index]);
    });

    // Set icons
  dailyIcons.forEach((img, index) => {
    const code = weather.daily.weather_code[index];
    img.src = getWeatherIcon(code);
    img.alt = `Weather icon for code ${code}`;
  });

//  Daily Day name
const dailyDates = weather.daily.time;
dvDayTitle.forEach((title, index) => {
  const date = new Date(dailyDates[index]);
  
  title.textContent = date.toLocaleDateString("en-US", { weekday: "short" });
});


}
 
function getWeatherIcon(code) {
    if (code === 0) return "assets/images/icon-sunny.webp";
    if (code >= 1 && code <= 3) return "assets/images/icon-partly-cloudy.webp";
    if (code >= 45 && code <= 48) return "assets/images/icon-fog.webp";
    if (code >= 51 && code <= 67) return "assets/images/icon-rain.webp";
    if (code >= 71 && code <= 77) return "assets/images/icon-snow.webp";
    if (code >= 80 && code <= 82) return "assets/images/icon-overcast.webp";
    if (code >= 95 && code <= 99) return "assets/images/icon-overcast.webp";
    return "assets/images/icon-storm.webp"; // fallback
  }


//  Hourly forecast
function getHourlyForecast(weather) {
    const hourlyTimesData = weather.hourly.time;
    const hourlyTempsData = weather.hourly.temperature_2m;
    const hourlyCodesData = weather.hourly.weather_code;

    for (let i = 0; i < 13; i++) {
        const date = new Date(hourlyTimesData[i]);

        const hour = date.toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        });

        hourlyTimes[i].textContent = hour;
        hourlyTemps[i].textContent = `${Math.round(hourlyTempsData[i])}°`;

        const code = hourlyCodesData[i];
        hourlyIcons[i].src = getWeatherIcon(code);
        hourlyIcons[i].alt = `Weather icon for code ${code}`;
    }
}  

function displayHourlyForecastForDay(dayName) {
    if (!globalWeatherData) return;
  
    const hourlyTimesData = globalWeatherData.hourly.time;
    const hourlyTempsData = globalWeatherData.hourly.temperature_2m;
    const hourlyCodesData = globalWeatherData.hourly.weather_code;
  
    const selectedDay = dayName.toLowerCase();
  
    // Filter all hours belonging to that weekday
    const filteredHours = [];
    for (let i = 0; i < hourlyTimesData.length; i++) {
      const date = new Date(hourlyTimesData[i]);
      const weekday = date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
      if (weekday === selectedDay) {
        filteredHours.push({
          time: date.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
          temp: Math.round(hourlyTempsData[i]),
          code: hourlyCodesData[i],
        });
      }
    }
  
    // Select existing elements
    const hourlyIcons = document.querySelectorAll(".hourly-hour-icon");
    const hourlyTimes = document.querySelectorAll(".hourly-hour-time");
    const hourlyTemps = document.querySelectorAll(".hourly-hour-temp");
  
    // Update weekdays entries 
    for (let i = 0; i < hourlyTimes.length; i++) {
      if (filteredHours[i]) {
        const hourData = filteredHours[i];
        hourlyIcons[i].src = getWeatherIcon(hourData.code);
        hourlyTimes[i].textContent = hourData.time;
        hourlyTemps[i].textContent = `${hourData.temp}°`;
      } else {
        hourlyIcons[i].src = "";
        hourlyTimes[i].textContent = "";
        hourlyTemps[i].textContent = "";
      }
    }
  }
  
// Weekday Change
  const hourlyDaySelect = document.getElementById("hourlyDay");

  hourlyDaySelect.addEventListener("change", (e) => {
    const selectedDay = e.target.value;
    if (selectedDay) {
      displayHourlyForecastForDay(selectedDay);
    }
  });


  btnSearch.addEventListener("click", () => {
    getGeoData();
  });


// Unit Change
 ddlunits.addEventListener("change", () => {
    getUserLocation(); 
});