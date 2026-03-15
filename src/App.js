import React, { useState, useEffect } from "react";
import { Line, Bar, Doughnut, Radar } from "react-chartjs-2";
import "./App.css";

import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);

  const API_KEY = "4763acdfdcaa99f69278a9f5bb42aa01";

  // AUTO LOCATION WEATHER
  const getLocationWeather = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.cod === 200) {
          setWeather(data);
          setCity(data.name);
        }
      });
    } else {
      alert("Geolocation not supported");
    }
  };

  useEffect(() => {
    getLocationWeather();
  }, []);

  // WEATHER COLORS
  const getWeatherColor = () => {
    if (!weather) return "#203a43";
    const condition = weather.weather[0].main;
    switch (condition) {
      case "Clear": return "linear-gradient(135deg,#f7971e,#ffd200)";
      case "Clouds": return "linear-gradient(135deg,#757F9A,#D7DDE8)";
      case "Rain": return "linear-gradient(135deg,#4e54c8,#8f94fb)";
      case "Thunderstorm": return "linear-gradient(135deg,#373B44,#4286f4)";
      case "Snow": return "linear-gradient(135deg,#83a4d4,#b6fbff)";
      case "Drizzle": return "linear-gradient(135deg,#89f7fe,#66a6ff)";
      case "Mist":
      case "Fog": return "linear-gradient(135deg,#606c88,#3f4c6b)";
      default: return "#203a43";
    }
  };

  const getTextColor = () => {
    if (!weather) return "white";
    const condition = weather.weather[0].main;
    switch (condition) {
      case "Clear":
      case "Snow":
      case "Drizzle": return "#222";
      default: return "white";
    }
  };

  // SEARCH WEATHER
  const getWeather = async () => {
    if (!city) return alert("Please enter a city name");
    if (city.trim().length < 3) return alert("City name must be at least 3 letters");
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.cod === 200) setWeather(data);
      else {
        alert("City not found");
        setWeather(null);
      }
    } catch {
      alert("Error fetching weather data");
    }
  };

  // CHART OPTIONS
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: getTextColor(), font: { size: 16 } } },
      tooltip: { enabled: true, mode: "index", intersect: false }
    },
    scales: {
      x: { ticks: { color: getTextColor(), font: { size: 14 } } },
      y: { ticks: { color: getTextColor(), font: { size: 14 } } }
    },
    animation: { duration: 1000 }
  };

  // CHART DATA
  const tempChart = {
    labels: ["Day1","Day2","Day3","Day4","Day5","Day6","Day7"],
    datasets: [{
      label: "Temperature (°C)",
      data: weather
        ? [
            weather.main.temp - 2,
            weather.main.temp - 1,
            weather.main.temp,
            weather.main.temp + 1,
            weather.main.temp + 2,
            weather.main.temp + 1,
            weather.main.temp
          ]
        : Array(7).fill(0),
      borderColor: "#ff6b6b",
      backgroundColor: "rgba(255,107,107,0.3)",
      tension: 0.4,
      fill: true,
      pointRadius: 6, // bigger dots
      pointHoverRadius: 10,
      pointBackgroundColor: "#ff6b6b"
    }]
  };

  const humidityChart = {
    labels: ["Morning","Afternoon","Evening","Night"],
    datasets: [{
      label: "Humidity %",
      data: weather
        ? [
            weather.main.humidity - 5,
            weather.main.humidity,
            weather.main.humidity + 5,
            weather.main.humidity
          ]
        : Array(4).fill(0),
      backgroundColor: ["#00bcd4","#4caf50","#ff9800","#f44336"],
      hoverOffset: 10 // bar hover animation
    }]
  };

  const windChart = {
    labels: ["Wind","Remaining"],
    datasets: [{
      label: "Wind (m/s)",
      data: weather ? [weather.wind.speed, Math.max(0,10-weather.wind.speed)] : [0,10],
      backgroundColor: ["#2196f3","#e0e0e0"],
      borderWidth: 2,
      hoverOffset: 20
    }]
  };

  const radarChart = {
    labels: ["Temp","Humidity","Wind","Cloud","Pressure"],
    datasets: [{
      label: "Weather Metrics",
      data: weather
        ? [
            weather.main.temp,
            weather.main.humidity,
            weather.wind.speed * 5,
            weather.clouds.all,
            weather.main.pressure / 10
          ]
        : Array(5).fill(0),
      backgroundColor: "rgba(0,255,200,0.3)",
      borderColor: "#00ffc8",
      borderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 10
    }]
  };

  return (
    <div className="container" style={{ background: getWeatherColor(), color: getTextColor(), minHeight:"100vh", transition:"0.5s" }}>
      <h1 className="title">🌦 Smart Weather Analysis Dashboard</h1>

      <div className="search-box">
        <input placeholder="Enter City" value={city} onChange={(e)=> {if(/^[a-zA-Z\s]*$/.test(e.target.value)) setCity(e.target.value)}}/>
        <button onClick={getWeather}>Search</button>
        <button onClick={getLocationWeather}>📍 My Location</button>
      </div>

      {weather && (
        <div className="weather-info">
          <h2>{weather.name}</h2>

          <div className="data-grid">
            <div className="card">🌡 Temp: {weather.main.temp} °C</div>
            <div className="card">💧 Humidity: {weather.main.humidity}%</div>
            <div className="card">☁ {weather.weather[0].description}</div>
            <div className="card">💨 Wind: {weather.wind.speed} m/s</div>
          </div>

          <div className="charts">
            <div className="chart-box line-chart">
              <h3>Temperature Trend</h3>
              <Line data={tempChart} options={chartOptions}/>
            </div>
            <div className="chart-box bar-chart">
              <h3>Humidity Analysis</h3>
              <Bar data={humidityChart} options={chartOptions}/>
            </div>
            <div className="chart-box doughnut-chart">
              <h3>Wind Speed</h3>
              <Doughnut data={windChart} options={{
                ...chartOptions,
                cutout: "65%",
                plugins: { legend: { position: "bottom", labels: { color: getTextColor() } } }
              }}/>
            </div>
            <div className="chart-box radar-chart">
              <h3>Weather Metrics</h3>
              <Radar data={radarChart} options={chartOptions}/>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;