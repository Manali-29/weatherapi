import React, { useEffect, useRef, useState } from "react";
import "./Weather.css";

import search_icon from "../assets/search.png";
import clear_icon from "../assets/clear.png";
import cloud_icon from "../assets/cloud.png";
import drizzle_icon from "../assets/drizzle.png";
import humidity_icon from "../assets/humidity.png";
import rain_icon from "../assets/rain.png";
import snow_icon from "../assets/snow.png";
import wind_icon from "../assets/wind.png";

const Weather = () => {
  const inputRef = useRef();
  const [weatherdata, setWeatherdata] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ 100% correct icon mapping for OpenWeather
  const allIcons = {
    "01d": clear_icon, "01n": clear_icon,                // Clear Sky

    "02d": cloud_icon, "02n": cloud_icon,                // Few Clouds
    "03d": cloud_icon, "03n": cloud_icon,                // Scattered Clouds
    "04d": cloud_icon, "04n": cloud_icon,                // Broken Clouds

    "09d": drizzle_icon, "09n": drizzle_icon,            // Drizzle

    "10d": rain_icon, "10n": rain_icon,                  // Rain

    "11d": rain_icon, "11n": rain_icon,                  // Thunderstorm (using rain icon)

    "13d": snow_icon, "13n": snow_icon,                  // Snow

    "50d": wind_icon, "50n": wind_icon,                  // Mist/Fog/Haze → wind.png
  };

  const API_KEY = "abcf7008233fc7b9e85e066000e2ad91";

  const search = async (city) => {
    if (!city || !city.trim()) {
      setError("Please enter a city name.");
      setWeatherdata(null);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const q = encodeURIComponent(city.trim());
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${q}&appid=${API_KEY}&units=metric`;
      const response = await fetch(url);
      const data = await response.json();

      const code = typeof data.cod === "string" ? Number(data.cod) : data.cod;
      if (code !== 200) {
        setError("City not found ❌ Try again");
        setWeatherdata(null);
        setLoading(false);
        return;
      }

      const iconCode = data.weather?.[0]?.icon;
      const icon = allIcons[iconCode] || cloud_icon; // Default = cloud

      setWeatherdata({
        humidity: data.main.humidity,
        windspeed: data.wind?.speed ?? "-",
        temperature: Math.round(data.main.temp),
        location: `${data.name}, ${data.sys.country}`,
        icon,
      });
    } catch {
      setError("Network error. Try again.");
      setWeatherdata(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search("New York");
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      search(inputRef.current.value);
    }
  };

  return (
    <div className="Weather">
      <div className="search-bar">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search city"
          onKeyDown={handleKeyDown}
        />
        <img
          src={search_icon}
          alt="search"
          onClick={() => search(inputRef.current.value)}
          style={{ cursor: "pointer" }}
        />
      </div>

      {loading && <p className="info">Loading...</p>}
      {error && <p className="error">{error}</p>}

      {weatherdata && (
        <>
          <img src={weatherdata.icon} alt="weather" className="weather-icon" />
          <p className="temp">{weatherdata.temperature}°C</p>
          <p className="city">{weatherdata.location}</p>

          <div className="weather-data">
            <div className="col">
              <img src={humidity_icon} alt="humidity" className="data-icon" />
              <div>
                <p>{weatherdata.humidity}%</p>
                <span>Humidity</span>
              </div>
            </div>

            <div className="col">
              <img src={wind_icon} alt="wind" className="data-icon" />
              <div>
                <p>{weatherdata.windspeed} km/h</p>
                <span>Wind</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;
