// src/services/weatherApi.ts

export interface WeatherResult {
  cityName: string;
  country: string;
  timezone: string;
  temperature: number;
  windspeed: number;
  winddirection: number;
}

export class WeatherError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WeatherError";
  }
}

/**
 * تجيب حالة الطقس لمدينة معيّنة باستخدام Open-Meteo
 */
export async function getWeatherByCity(city: string): Promise<WeatherResult> {
  if (!city.trim()) {
    throw new WeatherError("اكتب اسم مدينة أولاً");
  }

  // 1) Geocoding API — نحول اسم المدينة إلى lat/lon
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=en&format=json`
  );

  if (!geoRes.ok) {
    throw new WeatherError("Failed to fetch location data");
  }

  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new WeatherError("ما لكيت هاي المدينة، جرّب اسم آخر");
  }

  const location = geoData.results[0];
  const { latitude, longitude, name, country, timezone } = location;

  // 2) Weather API — نجيب حالة الطقس
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${encodeURIComponent(
      timezone
    )}`
  );

  if (!weatherRes.ok) {
    throw new WeatherError("Failed to fetch weather data");
  }

  const weatherData = await weatherRes.json();

  if (!weatherData.current_weather) {
    throw new WeatherError("No current weather data found");
  }

  return {
    cityName: name,
    country,
    timezone,
    temperature: weatherData.current_weather.temperature,
    windspeed: weatherData.current_weather.windspeed,
    winddirection: weatherData.current_weather.winddirection,
  };
}
