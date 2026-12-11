import { useState, useEffect } from "react";

function App() {
  const [recentCities, setRecentCities] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(new Date());
  }, 1000);

  return () => clearInterval(timer);
}, []);
  const [city, setCity] = useState("Bhubaneswar");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  

  const getWeather = async (searchCity = city) => {
    if (!searchCity.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Find city coordinates
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1`
      );

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found!");
      }

      const place = geoData.results[0];

      // Step 2: Get weather information
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      );

      const data = await weatherResponse.json();

      setWeather({
        name: place.name,
        country: place.country,
        current: data.current,
        daily: data.daily,
      });

      setCity(place.name);
      setRecentCities((previous) => [
  place.name,
  ...previous.filter((item) => item !== place.name),
].slice(0, 5));
    } catch (err) {
      setError(err.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const getCondition = (code) => {
    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 67) return "Rainy";
    if (code <= 77) return "Snowy";
    if (code <= 82) return "Rain Showers";
    if (code >= 95) return "Thunderstorm";
    return "Cloudy";
  };

  const getIcon = (code) => {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code <= 48) return "🌫️";
    if (code <= 67) return "🌧️";
    if (code <= 77) return "❄️";
    if (code <= 82) return "🌦️";
    if (code >= 95) return "⛈️";
    return "☁️";
  };

  return (
    <div className={`min-h-screen text-white px-5 py-8 transition-colors duration-700 ${
  weather?.current?.weather_code === 0
    ? "bg-blue-950"
    : weather?.current?.weather_code >= 51
    ? "bg-slate-950"
    : "bg-slate-800"
}`}>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-bold text-sky-400">
            ☁ SkyCast
          </h1>
         <div className="text-right">
  <p className="text-gray-400 text-sm">Weather Dashboard</p>

  <p className="text-sky-300 text-sm mt-1">
    {currentTime.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })}
  </p>

  <p className="text-white text-sm">
    {currentTime.toLocaleTimeString("en-IN")}
  </p>
</div>
          
        </header>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") getWeather();
            }}
            placeholder="Search city..."
            className="flex-1 min-w-0 bg-[#151e30] border border-gray-700 rounded-xl px-5 py-4 outline-none focus:border-sky-400"
          />

          <button
            onClick={() => getWeather()}
            disabled={loading}
          className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 px-6 py-4 rounded-xl font-semibold"
          >
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-center mb-6">
            {error}
          </p>
        )}

        {recentCities.length > 0 && (
          <div className="mb-8">
            <h3 className="text-gray-300 mb-3 font-semibold">
              Recent Searches
            </h3>

            <div className="flex flex-wrap gap-3">
              {recentCities.map((name) => (
                <button
                  key={name}
                  onClick={() => getWeather(name)}
                  className="bg-[#151e30] border border-gray-700 px-4 py-2 rounded-full text-sky-300 hover:bg-sky-900"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        {!weather && !loading && !error && (
          <div className="text-center text-gray-400 py-10">
            <div className="text-7xl mb-4">🌤️</div>
            <p>Search for a city to see its weather.</p>
            <button
              onClick={() => getWeather("Bhubaneswar")}
              className="mt-5 text-sky-400 underline"
            >
              Show Bhubaneswar Weather
            </button>
          </div>
        )}

        {loading && (
          <p className="text-center text-sky-400 py-10">
            Getting weather information...
          </p>
        )}

        {weather && (
          <>
            {/* Current Weather */}
            <section className="bg-gradient-to-br from-[#172b49] to-[#101827] border border-gray-700 rounded-3xl p-8 mb-8 shadow-xl">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                <div>
                  <p className="text-gray-400 text-lg">
                    Current Weather
                  </p>
                  <h2 className="text-3xl font-bold mt-2">
                    {weather.name}, {weather.country}
                  </h2>
                  <p className="text-sky-300 mt-3 text-lg">
                    {getCondition(weather.current.weather_code)}
                  </p>
                  <p className="text-gray-400 mt-2">
                    Feels like {Math.round(weather.current.apparent_temperature)}°C
                  </p>
                </div>

                <div className="text-center">
                  <div className="text-8xl">
                    {getIcon(weather.current.weather_code)}
                  </div>
                  <p className="text-6xl font-bold mt-3">
                    {Math.round(weather.current.temperature_2m)}°C
                  </p>
                </div>
              </div>
            </section>

            {/* Weather Details */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-10">
              <div className="bg-[#151e30] rounded-2xl p-6 border border-gray-800">
                <p className="text-gray-400">💧 Humidity</p>
                <h3 className="text-3xl font-bold mt-3">
                  {weather.current.relative_humidity_2m}%
                </h3>
              </div>

              <div className="bg-[#151e30] rounded-2xl p-6 border border-gray-800">
                <p className="text-gray-400">💨 Wind Speed</p>
                <h3 className="text-3xl font-bold mt-3">
                  {weather.current.wind_speed_10m} km/h
                </h3>
              </div>
            </section>

            {/* 5 Day Forecast */}
            <section>
              <h2 className="text-2xl font-bold mb-5">
                5-Day Forecast
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                {weather.daily.time.map((day, index) => (
                  <div
                    key={day}
                    className="bg-[#151e30] border border-gray-800 rounded-2xl p-5 text-center"
                  >
                    <p className="text-gray-400 text-sm">
                      {new Date(day + "T12:00:00").toLocaleDateString(
                        "en-US",
                        { weekday: "short" }
                      )}
                    </p>

                    <div className="text-4xl my-4">
                      {getIcon(weather.daily.weather_code[index])}
                    </div>

                    <p className="font-bold text-lg">
                      {Math.round(weather.daily.temperature_2m_max[index])}°
                    </p>

                    <p className="text-gray-400">
                      {Math.round(weather.daily.temperature_2m_min[index])}°
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        <footer className="text-center text-gray-500 text-sm mt-12">
          <p>SkyCast Weather App | Built with React & Tailwind CSS</p>
          <p className="mt-2">Weather data by Open-Meteo</p>
        </footer>

      </div>
    </div>
  );
}

export default App;