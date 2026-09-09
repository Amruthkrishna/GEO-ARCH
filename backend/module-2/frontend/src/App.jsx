import { useEffect, useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [mines, setMines] = useState([]);
  const [mine, setMine] = useState("");
  const [production, setProduction] = useState(3500);
  const [equipment, setEquipment] = useState(90);

  const [result, setResult] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/mines`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load mines");
        return res.json();
      })
      .then((data) => {
        setMines(data.mines);

        if (data.mines.length > 0) {
          setMine(data.mines[0]);
        }
      })
      .catch(() => {
        setError("Unable to connect to the MOIL backend.");
      });
  }, []);

  const runForecast = async () => {
    if (!mine) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mine_name: mine,
          expected_production_tonnes: Number(production),
          equipment_availability: Number(equipment),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail?.message || "Prediction failed"
        );
      }

      setResult(data);

      const weatherResponse = await fetch(
        `${API}/weather/${encodeURIComponent(mine)}`
      );

      if (weatherResponse.ok) {
        const weatherData = await weatherResponse.json();
        setWeather(weatherData);
      }
    } catch (err) {
      setError(err.message || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  const getRiskClass = () => {
    if (!result) return "";

    const category = result.risk.risk_category.toLowerCase();

    if (category === "low") return "risk-low";
    if (category === "medium") return "risk-medium";
    return "risk-high";
  };

  const getRiskIcon = () => {
    if (!result) return "●";

    if (result.risk.risk_category === "Low") return "✓";
    if (result.risk.risk_category === "Medium") return "!";
    return "!";
  };

  return (
    <div className="app">

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">M</div>

          <div>
            <div className="brand-title">
              MOIL
            </div>

            <div className="brand-subtitle">
              SHORTFALL FORECAST SYSTEM
            </div>
          </div>
        </div>

        <div className="system-status">
          <span className="status-dot"></span>
          SYSTEM ONLINE
        </div>
      </header>

      <main className="container">

        <section className="hero">
          <div>
            <p className="eyebrow">
              MODEL 2 · OPERATIONAL INTELLIGENCE
            </p>

            <h1>
              Weekly Shortfall
              <span> Forecast</span>
            </h1>

            <p className="hero-description">
              Predict production shortfall risk using operational,
              equipment and weather intelligence.
            </p>
          </div>

          <div className="model-badge">
            <div className="badge-label">
              ML MODEL
            </div>

            <div className="badge-value">
              Logistic Regression
            </div>

            <div className="badge-meta">
              22 FEATURES · WEEKLY FORECAST
            </div>
          </div>
        </section>

        <section className="control-panel">

          <div className="section-heading">
            <div>
              <p className="section-kicker">
                FORECAST INPUT
              </p>

              <h2>
                Configure Mine Conditions
              </h2>
            </div>

            <div className="forecast-label">
              7-DAY FORECAST
            </div>
          </div>

          <div className="inputs-grid">

            <div className="input-group">
              <label>
                Mine
              </label>

              <select
                value={mine}
                onChange={(e) => {
                  setMine(e.target.value);
                  setResult(null);
                  setWeather(null);
                }}
              >
                {mines.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label>
                Expected Production
              </label>

              <div className="input-with-unit">
                <input
                  type="number"
                  min="1"
                  value={production}
                  onChange={(e) =>
                    setProduction(e.target.value)
                  }
                />

                <span>TONNES</span>
              </div>
            </div>

            <div className="input-group equipment-group">
              <div className="equipment-header">
                <label>
                  Equipment Availability
                </label>

                <strong>
                  {equipment}%
                </strong>
              </div>

              <input
                className="range"
                type="range"
                min="70"
                max="100"
                value={equipment}
                onChange={(e) =>
                  setEquipment(Number(e.target.value))
                }
              />

              <div className="range-labels">
                <span>70%</span>
                <span>100%</span>
              </div>
            </div>

            <button
              className="forecast-button"
              onClick={runForecast}
              disabled={loading || !mine}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  ANALYZING...
                </>
              ) : (
                <>
                  FORECAST SHORTFALL
                  <span className="arrow">→</span>
                </>
              )}
            </button>

          </div>
        </section>

        {error && (
          <div className="error-box">
            <strong>Backend connection error</strong>
            <span>{error}</span>
          </div>
        )}

        {result && (
          <>
            <section className="results-heading">
              <div>
                <p className="section-kicker">
                  FORECAST RESULT
                </p>

                <h2>
                  {result.mine_name}
                </h2>
              </div>

              <div className="forecast-period">
                <span>FORECAST PERIOD</span>
                <strong>
                  {result.forecast_period.start}
                  {" — "}
                  {result.forecast_period.end}
                </strong>
              </div>
            </section>

            <section className="metrics-grid">

              <div className={`metric-card main-risk ${getRiskClass()}`}>
                <div className="metric-top">
                  <span>RISK SCORE</span>
                  <span className="risk-icon">
                    {getRiskIcon()}
                  </span>
                </div>

                <div className="risk-number">
                  {result.risk.risk_score}
                  <small>/100</small>
                </div>

                <div className="risk-category">
                  {result.risk.risk_category} RISK
                </div>

                <div className="risk-bar">
                  <div
                    style={{
                      width: `${result.risk.risk_score}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>SHORTFALL PROBABILITY</span>
                  <span className="metric-icon">%</span>
                </div>

                <div className="metric-number">
                  {(result.prediction.shortfall_probability * 100).toFixed(1)}
                  <small>%</small>
                </div>

                <div className="metric-description">
                  Model probability of production shortfall
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>PREDICTION</span>
                  <span className="metric-icon">AI</span>
                </div>

                <div className="prediction-result">
                  {result.prediction.shortfall_prediction === 1
                    ? "SHORTFALL"
                    : "NO SHORTFALL"}
                </div>

                <div className="metric-description">
                  Next-week operational forecast
                </div>
              </div>

            </section>

            <section className="details-grid">

              <div className="panel production-panel">

                <div className="panel-title">
                  <div>
                    <p className="section-kicker">
                      PRODUCTION INTELLIGENCE
                    </p>
                    <h3>
                      Production Pressure
                    </h3>
                  </div>

                  <div className="panel-icon">
                    ↗
                  </div>
                </div>

                <div className="production-value">
                  {result.production_summary.production_pressure_percent > 0
                    ? "+"
                    : ""}
                  {result.production_summary.production_pressure_percent}%
                </div>

                <p className="production-caption">
                  Relative to historical mine production baseline
                </p>

                <div className="production-stats">

                  <div>
                    <span>EXPECTED</span>
                    <strong>
                      {Number(
                        result.production_summary.expected_production_tonnes
                      ).toLocaleString()}
                      <small> t</small>
                    </strong>
                  </div>

                  <div>
                    <span>BASELINE</span>
                    <strong>
                      {Number(
                        result.production_summary
                          .historical_production_baseline_tonnes
                      ).toLocaleString()}
                      <small> t</small>
                    </strong>
                  </div>

                </div>
              </div>

              <div className="panel">

                <div className="panel-title">
                  <div>
                    <p className="section-kicker">
                      WEATHER INTELLIGENCE
                    </p>
                    <h3>
                      7-Day Forecast
                    </h3>
                  </div>

                  <div className="weather-icon">
                    ☁
                  </div>
                </div>

                <div className="weather-grid">

                  <div className="weather-stat">
                    <span>RAINFALL</span>
                    <strong>
                      {result.weather_summary.rainfall_total_mm}
                      <small> mm</small>
                    </strong>
                  </div>

                  <div className="weather-stat">
                    <span>MAX RAIN</span>
                    <strong>
                      {result.weather_summary.rainfall_max_mm}
                      <small> mm</small>
                    </strong>
                  </div>

                  <div className="weather-stat">
                    <span>MIN TEMP</span>
                    <strong>
                      {result.weather_summary.temperature_min_mean_c}
                      <small> °C</small>
                    </strong>
                  </div>

                  <div className="weather-stat">
                    <span>MAX TEMP</span>
                    <strong>
                      {result.weather_summary.temperature_max_mean_c}
                      <small> °C</small>
                    </strong>
                  </div>

                  <div className="weather-stat">
                    <span>HEAVY RAIN DAYS</span>
                    <strong>
                      {result.weather_summary.heavy_rainfall_days}
                    </strong>
                  </div>

                  <div className="weather-stat">
                    <span>HEAVY RAIN</span>
                    <strong>
                      {result.weather_summary.heavy_rainfall_flag
                        ? "YES"
                        : "NO"}
                    </strong>
                  </div>

                </div>
              </div>

            </section>

            {weather && (
              <section className="panel daily-panel">

                <div className="panel-title">
                  <div>
                    <p className="section-kicker">
                      DAILY WEATHER
                    </p>

                    <h3>
                      Seven-Day Outlook
                    </h3>
                  </div>
                </div>

                <div className="daily-grid">

                  {weather.daily.date.map((date, index) => {

                    const rainfall =
                      weather.daily.rainfall_mm[index];

                    const tmin =
                      weather.daily.temperature_min_c[index];

                    const tmax =
                      weather.daily.temperature_max_c[index];

                    return (
                      <div
                        className="day-card"
                        key={date}
                      >
                        <span className="day-date">
                          {new Date(date).toLocaleDateString(
                            "en-IN",
                            {
                              weekday: "short",
                              day: "numeric",
                            }
                          )}
                        </span>

                        <div className="day-weather">
                          ☁
                        </div>

                        <strong>
                          {tmax.toFixed(1)}°
                        </strong>

                        <span>
                          {tmin.toFixed(1)}° min
                        </span>

                        <div className="rain">
                          💧 {rainfall.toFixed(1)} mm
                        </div>
                      </div>
                    );
                  })}

                </div>
              </section>
            )}

            <section className="bottom-grid">

              <div className="panel equipment-panel">

                <div className="panel-title">
                  <div>
                    <p className="section-kicker">
                      EQUIPMENT
                    </p>

                    <h3>
                      Availability
                    </h3>
                  </div>
                </div>

                <div className="equipment-big">
                  {result.input_summary.equipment_availability_percent}
                  <small>%</small>
                </div>

                <div className="availability-bar">
                  <div
                    style={{
                      width: `${result.input_summary.equipment_availability_percent}%`,
                    }}
                  ></div>
                </div>

                <p>
                  Current equipment availability supplied to model
                </p>
              </div>

              <div className="panel model-panel">

                <div className="panel-title">
                  <div>
                    <p className="section-kicker">
                      MODEL DIAGNOSTICS
                    </p>

                    <h3>
                      Prediction Engine
                    </h3>
                  </div>
                </div>

                <div className="model-info">

                  <div>
                    <span>MODEL</span>
                    <strong>
                      Logistic Regression
                    </strong>
                  </div>

                  <div>
                    <span>FEATURES</span>
                    <strong>
                      {result.model_diagnostics.number_of_model_features}
                    </strong>
                  </div>

                  <div>
                    <span>OUTSIDE TRAINING RANGE</span>
                    <strong>
                      {result.model_diagnostics.features_outside_training_range}
                    </strong>
                  </div>

                </div>

              </div>

            </section>

          </>
        )}

        {!result && !loading && !error && (
          <section className="empty-state">

            <div className="empty-icon">
              ◈
            </div>

            <h2>
              Ready for Forecast
            </h2>

            <p>
              Select a mine and enter the expected weekly
              production to generate a shortfall risk forecast.
            </p>

          </section>
        )}

      </main>

      <footer>
        <span>
          MOIL · Model 2 · Shortfall Forecast
        </span>

        <span>
          Prototype Dashboard · Synthetic Operational Data
        </span>
      </footer>

    </div>
  );
}

export default App;