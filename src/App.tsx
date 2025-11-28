// src/App.tsx
import { useState, FormEvent } from "react";
import { getWeatherByCity, type WeatherResult, WeatherError } from "./services/weatherApi";

export default function App() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setWeather(null);
    setLoading(true);

    try {
      const data = await getWeatherByCity(city);
      setWeather(data);
    } catch (err) {
      console.error(err);
      if (err instanceof WeatherError) {
        setError(err.message);
      } else {
        setError("صار خطأ أثناء جلب البيانات");
      }
    } finally {
      setLoading(false);
    }
  };

  const getWeatherEmoji = () => {
    if (!weather) return "🌥️";
    const t = weather.temperature;
    if (t <= 5) return "❄️";
    if (t <= 18) return "⛅";
    if (t <= 30) return "🌤️";
    return "🔥";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-sky-900 text-slate-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl space-y-6">
        {/* العنوان */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Weather <span className="text-sky-400">Now</span>
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            اكتب اسم مدينة حتى تشوف حالة الطقس الحالية 🌍
          </p>
        </header>

        {/* فورم البحث */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 items-stretch"
        >
          <input
            type="text"
            placeholder="مثال: Baghdad, London, Tokyo..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/70 outline-none text-sm md:text-base placeholder:text-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-sky-700 text-sm md:text-base font-semibold shadow-lg shadow-sky-500/20 transition"
          >
            {loading ? "جاري البحث..." : "Search"}
          </button>
        </form>

        {/* رسالة خطأ */}
        {error && (
          <div className="text-red-300 text-sm bg-red-900/30 border border-red-700/60 rounded-xl px-4 py-2">
            {error}
          </div>
        )}

        {/* كارت الطقس */}
        {weather && (
          <main className="relative rounded-3xl bg-slate-900/60 border border-slate-700/70 shadow-2xl shadow-sky-900/40 overflow-hidden">
            {/* هالة خلفية */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-sky-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -left-24 -bottom-24 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative p-6 md:p-7 flex flex-col gap-6">
              {/* العنوان / المكان */}
              <section className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold leading-tight">
                    {weather.cityName}, {weather.country}
                  </h2>
                  <p className="text-xs md:text-sm text-slate-300 mt-1">
                    Timezone:{" "}
                    <span className="font-mono text-sky-300">
                      {weather.timezone}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col items-end">
                  <div className="text-4xl md:text-5xl">{getWeatherEmoji()}</div>
                  <span className="text-[11px] md:text-xs text-slate-300 mt-1">
                    Open-Meteo API
                  </span>
                </div>
              </section>

              {/* الحرارة الرئيسية */}
              <section className="flex items-center justify-between gap-6">
                <div className="flex-1 flex flex-col">
                  <span className="text-sm text-slate-300 mb-1">
                    Current temperature
                  </span>
                  <div className="flex items_end gap-2">
                    <span className="text-5xl md:text-6xl font-extrabold tracking-tight">
                      {weather.temperature}
                    </span>
                    <span className="text-xl md:text-2xl text-sky-300 font-semibold">
                      °C
                    </span>
                  </div>
                </div>

                {/* معلومات صغيرة */}
                <div className="flex flex-col gap-2 text-xs md:text-sm">
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 border border-slate-600/70 px-3 py-1">
                    <span className="h-2 w-2 rounded-full bg-sky-400" />
                    <span className="text-slate-200">Feels like now</span>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 border border-slate-600/70 px-3 py-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-slate-200">
                      Live data – no API key
                    </span>
                  </div>
                </div>
              </section>

              {/* معلومات إضافية */}
              <section className="grid grid-cols-2 gap-3 pt-2 text-xs md:text-sm">
                <div className="rounded-2xl bg-slate-900/70 border border-slate-700/80 px-4 py-3 flex flex-col gap-1">
                  <span className="text-slate-400">Wind speed</span>
                  <span className="font-semibold text-slate-100">
                    {weather.windspeed}{" "}
                    <span className="text-slate-400">km/h</span>
                  </span>
                </div>

                <div className="rounded-2xl bg-slate-900/70 border border-slate-700/80 px-4 py-3 flex flex-col gap-1">
                  <span className="text-slate-400">Wind direction</span>
                  <span className="font-semibold text-slate-100">
                    {weather.winddirection}°
                  </span>
                </div>
              </section>
            </div>
          </main>
        )}

        {/* فوتر */}
        <footer className="text-center text-[11px] text-slate-400 mt-4">
          Built with <span className="text-sky-400 font-semibold">React</span>{" "}
          + <span className="text-sky-400 font-semibold">TailwindCSS</span> ·
          Weather data from{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 decoration-sky-500 hover:text-sky-300"
          >
            Open-Meteo
          </a>
        </footer>
      </div>
    </div>
  );
}
