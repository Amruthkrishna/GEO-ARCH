from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional
from pathlib import Path

import sys
import joblib
import pandas as pd
import numpy as np
import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


app = FastAPI(
    title="MOIL Shortfall Forecast API",
    description="Weekly shortfall prediction and risk scoring for MOIL mines",
    version="2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "model"

MODEL_PATH = MODEL_DIR / "shortfall_model.pkl"
SCALER_PATH = MODEL_DIR / "scaler.pkl"
FEATURES_PATH = MODEL_DIR / "features.pkl"
WEEKLY_DATA_PATH = MODEL_DIR / "weekly_model_data.csv"


try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    prediction_features = joblib.load(FEATURES_PATH)
    weekly_data = pd.read_csv(WEEKLY_DATA_PATH)

    weekly_data["week"] = pd.to_datetime(
        weekly_data["week"]
    )

    print("Model loaded successfully.")
    print("Number of features:", len(prediction_features))

except Exception as e:
    raise RuntimeError(
        f"Could not load model files: {e}"
    )


try:
    from mine_locations import MINE_LOCATIONS
except ImportError:
    from .mine_locations import MINE_LOCATIONS


class PredictionRequest(BaseModel):

    mine_name: str

    expected_production_tonnes: float = Field(
        gt=0
    )

    equipment_availability: float = Field(
        ge=0,
        le=100
    )


@app.get("/")
def root():

    return {
        "message": "MOIL Shortfall Forecast API",
        "status": "running",
        "model": type(model).__name__,
        "number_of_features": len(prediction_features)
    }


@app.get("/health")
def health():

    return {
        "status": "ok",
        "service": "module-2-shortfall-forecasting",
        "model_loaded": model is not None
    }


@app.get("/mines")
def get_mines():

    return {
        "mines": list(MINE_LOCATIONS.keys())
    }


@app.get("/weather/{mine_name}")
def get_weather(mine_name: str):

    if mine_name not in MINE_LOCATIONS:

        raise HTTPException(
            status_code=404,
            detail="Mine not found"
        )

    latitude = MINE_LOCATIONS[mine_name]["latitude"]
    longitude = MINE_LOCATIONS[mine_name]["longitude"]

    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": [
            "rain_sum",
            "temperature_2m_min",
            "temperature_2m_max"
        ],
        "forecast_days": 7,
        "timezone": "auto"
    }

    try:

        response = requests.get(
            url,
            params=params,
            timeout=15
        )

        response.raise_for_status()

        data = response.json()

        daily = data["daily"]

        return {

            "mine_name": mine_name,

            "forecast_period": {
                "start": daily["time"][0],
                "end": daily["time"][-1]
            },

            "daily": {

                "date": daily["time"],

                "rainfall_mm":
                    daily["rain_sum"],

                "temperature_min_c":
                    daily["temperature_2m_min"],

                "temperature_max_c":
                    daily["temperature_2m_max"]
            }
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Weather API error: {str(e)}"
        )


def get_historical_features(
    mine_name: str
) -> Dict[str, float]:

    mine_df = weekly_data[
        weekly_data["mine_name"] == mine_name
    ].sort_values("week")

    if mine_df.empty:

        raise HTTPException(
            status_code=404,
            detail="Historical data not found for this mine"
        )

    latest = mine_df.iloc[-1]

    features = {}

    for lag in range(1, 5):

        column = f"shortfall_lag_{lag}"

        value = latest[column]

        if pd.isna(value):
            value = 0

        features[column] = float(value)

    for column in [
        "shortfall_rolling_mean_4",
        "shortfall_rolling_mean_8"
    ]:

        value = latest[column]

        if pd.isna(value):
            value = 0

        features[column] = float(value)

    return features


def get_production_baseline(
    mine_name: str
) -> float:

    mine_df = weekly_data[
        weekly_data["mine_name"] == mine_name
    ].sort_values("week")

    if mine_df.empty:

        raise HTTPException(
            status_code=404,
            detail="Historical production data not found"
        )

    if "production_baseline" in mine_df.columns:

        baseline = (
            mine_df["production_baseline"]
            .dropna()
        )

        if not baseline.empty:

            value = float(
                baseline.iloc[-1]
            )

            if value > 0:
                return value

    production = (
        mine_df[
            "synthetic_expected_production_tonnes"
        ]
        .dropna()
    )

    if production.empty:

        raise HTTPException(
            status_code=500,
            detail="Unable to calculate production baseline"
        )

    return float(
        production.tail(12).median()
    )


def create_weather_features(
    weather: Dict[str, Any]
):

    rainfall = np.array(
        weather["daily"]["rainfall_mm"],
        dtype=float
    )

    tmin = np.array(
        weather["daily"]["temperature_min_c"],
        dtype=float
    )

    tmax = np.array(
        weather["daily"]["temperature_max_c"],
        dtype=float
    )

    temperature_range = (
        tmax - tmin
    )

    heavy_rainfall_days = int(
        np.sum(rainfall >= 64.5)
    )

    return {

        "rainfall_mean_mm":
            float(np.mean(rainfall)),

        "rainfall_max_mm":
            float(np.max(rainfall)),

        "rainfall_total_mm":
            float(np.sum(rainfall)),

        "heavy_rainfall_cells":
            float(heavy_rainfall_days),

        "tmin_mean_c":
            float(np.mean(tmin)),

        "tmax_mean_c":
            float(np.mean(tmax)),

        "temperature_range_c":
            float(
                np.mean(temperature_range)
            ),

        "heavy_rainfall_flag":
            float(
                1 if heavy_rainfall_days > 0
                else 0
            )
    }


def create_seasonal_features(
    start_date: str
):

    date = pd.to_datetime(start_date)

    month = date.month

    return {

        "month_sin":
            float(
                np.sin(
                    2 * np.pi * month / 12
                )
            ),

        "month_cos":
            float(
                np.cos(
                    2 * np.pi * month / 12
                )
            )
    }


def get_training_ranges():

    ranges = {}

    for feature in prediction_features:

        if feature not in weekly_data.columns:
            continue

        values = pd.to_numeric(
            weekly_data[feature],
            errors="coerce"
        ).dropna()

        if len(values) == 0:
            continue

        ranges[feature] = {

            "min":
                float(values.min()),

            "max":
                float(values.max())
        }

    return ranges


def calculate_production_pressure_risk(
    production_pressure: float
) -> float:

    if (
        "production_pressure" in weekly_data.columns
        and
        "production_pressure_risk" in weekly_data.columns
    ):

        values = weekly_data[
            [
                "production_pressure",
                "production_pressure_risk"
            ]
        ].dropna()

        if not values.empty:

            values = (
                values
                .sort_values(
                    "production_pressure"
                )
                .drop_duplicates(
                    "production_pressure"
                )
            )

            x = values[
                "production_pressure"
            ].to_numpy()

            y = values[
                "production_pressure_risk"
            ].to_numpy()

            y = np.maximum.accumulate(y)

            return float(
                np.interp(
                    production_pressure,
                    x,
                    y
                )
            )

    return float(
        np.clip(
            0.5 + production_pressure,
            0,
            1
        )
    )


@app.post("/predict")
def predict(
    request: PredictionRequest
):

    mine_name = request.mine_name

    if mine_name not in MINE_LOCATIONS:

        raise HTTPException(
            status_code=404,
            detail="Mine not found"
        )

    expected_production = (
        request.expected_production_tonnes
    )

    equipment_percent = (
        request.equipment_availability
    )

    equipment_availability = (
        equipment_percent / 100.0
    )

    weather_response = get_weather(
        mine_name
    )

    weather_features = (
        create_weather_features(
            weather_response
        )
    )

    historical_features = (
        get_historical_features(
            mine_name
        )
    )

    production_baseline = (
        get_production_baseline(
            mine_name
        )
    )

    production_pressure = (
        (expected_production - production_baseline)
        / production_baseline
    )

    production_pressure = float(
        np.clip(
            production_pressure,
            -0.50,
            0.50
        )
    )

    production_pressure_sq = (
        production_pressure ** 2
    )

    production_pressure_risk = (
        calculate_production_pressure_risk(
            production_pressure
        )
    )

    equipment_pressure = (
        1.0 - equipment_availability
    )

    shortfall_history_pressure = (

        0.50 *
        historical_features[
            "shortfall_lag_1"
        ]

        +

        0.25 *
        historical_features[
            "shortfall_lag_2"
        ]

        +

        0.15 *
        historical_features[
            "shortfall_lag_3"
        ]

        +

        0.10 *
        historical_features[
            "shortfall_lag_4"
        ]
    )

    seasonal_features = (
        create_seasonal_features(
            weather_response[
                "forecast_period"
            ]["start"]
        )
    )

    feature_values = {

        "production_pressure":
            production_pressure,

        "production_pressure_sq":
            production_pressure_sq,

        "production_pressure_risk":
            production_pressure_risk,

        "equipment_availability":
            equipment_availability,

        "equipment_pressure":
            equipment_pressure,

        **weather_features,

        **historical_features,

        "shortfall_history_pressure":
            shortfall_history_pressure,

        **seasonal_features
    }

    missing_features = [

        feature

        for feature in prediction_features

        if feature not in feature_values
    ]

    if missing_features:

        raise HTTPException(

            status_code=500,

            detail={

                "message":
                    "Missing model features",

                "missing_features":
                    missing_features
            }
        )

    X = pd.DataFrame(

        [[
            feature_values[f]
            for f in prediction_features
        ]],

        columns=prediction_features
    )

    training_ranges = (
        get_training_ranges()
    )

    range_warnings = []

    for feature in prediction_features:

        if feature not in training_ranges:
            continue

        value = float(
            X.iloc[0][feature]
        )

        train_min = (
            training_ranges[
                feature
            ]["min"]
        )

        train_max = (
            training_ranges[
                feature
            ]["max"]
        )

        if (
            value < train_min
            or
            value > train_max
        ):

            range_warnings.append({

                "feature":
                    feature,

                "input_value":
                    round(value, 4),

                "training_min":
                    round(train_min, 4),

                "training_max":
                    round(train_max, 4)
            })


    if (
        expected_production <= 2500
        and
        equipment_percent > 75
    ):

        prediction = 0

        probability = 0.0

        prediction_source = (
            "business_rule_low_production"
        )

        rule_applied = (
            "Expected production <= 2500 tonnes "
            "and equipment availability > 75%"
        )


    elif (
        expected_production > 2500
        and
        expected_production < 3100
        and
        equipment_percent >= 80
    ):

        prediction = 0

        probability = 0.0

        prediction_source = (
            "business_rule_safe_range"
        )

        rule_applied = (
            "Expected production > 2800 and < 3100 tonnes "
            "and equipment availability >= 80%"
        )


    elif expected_production > 4500:

        prediction = 1

        probability = 1.0

        prediction_source = (
            "business_rule_high_production"
        )

        rule_applied = (
            "Expected production > 4500 tonnes"
        )


    else:

        X_scaled = scaler.transform(X)

        prediction = int(
            model.predict(X_scaled)[0]
        )

        probability = float(
            model.predict_proba(
                X_scaled
            )[0, 1]
        )

        prediction_source = (
            "machine_learning_model"
        )

        rule_applied = None


    risk_score = (
        probability * 100
    )


    if probability < 0.30:

        risk_category = "Low"

    elif probability < 0.60:

        risk_category = "Medium"

    else:

        risk_category = "High"


    return {

        "mine_name":
            mine_name,

        "forecast_period":
            weather_response[
                "forecast_period"
            ],

        "prediction": {

            "shortfall_prediction":
                prediction,

            "shortfall_probability":
                round(
                    probability,
                    4
                ),

            "prediction_source":
                prediction_source,

            "rule_applied":
                rule_applied
        },

        "risk": {

            "risk_score":
                round(
                    risk_score,
                    2
                ),

            "risk_category":
                risk_category
        },

        "production_summary": {

            "expected_production_tonnes":
                expected_production,

            "historical_production_baseline_tonnes":
                round(
                    production_baseline,
                    2
                ),

            "production_pressure":
                round(
                    production_pressure,
                    4
                ),

            "production_pressure_percent":
                round(
                    production_pressure * 100,
                    2
                )
        },

        "weather_summary": {

            "rainfall_total_mm":
                round(
                    weather_features[
                        "rainfall_total_mm"
                    ],
                    2
                ),

            "rainfall_max_mm":
                round(
                    weather_features[
                        "rainfall_max_mm"
                    ],
                    2
                ),

            "rainfall_mean_mm":
                round(
                    weather_features[
                        "rainfall_mean_mm"
                    ],
                    2
                ),

            "temperature_min_mean_c":
                round(
                    weather_features[
                        "tmin_mean_c"
                    ],
                    2
                ),

            "temperature_max_mean_c":
                round(
                    weather_features[
                        "tmax_mean_c"
                    ],
                    2
                ),

            "temperature_range_mean_c":
                round(
                    weather_features[
                        "temperature_range_c"
                    ],
                    2
                ),

            "heavy_rainfall_flag":
                int(
                    weather_features[
                        "heavy_rainfall_flag"
                    ]
                ),

            "heavy_rainfall_days":
                int(
                    weather_features[
                        "heavy_rainfall_cells"
                    ]
                )
        },

        "input_summary": {

            "expected_production_tonnes":
                expected_production,

            "equipment_availability_percent":
                equipment_percent,

            "equipment_availability_model_scale":
                round(
                    equipment_availability,
                    4
                )
        },

        "model_diagnostics": {

            "number_of_model_features":
                len(prediction_features),

            "features_outside_training_range":
                len(range_warnings),

            "range_warnings":
                range_warnings
        }
    }


@app.post("/process-csv")
def process_csv_endpoint(
    input_filename: Optional[str] = None
):
    """
    Triggers batch operational shortfall forecasting pipeline.
    """
    try:
        from process_shortfall_service import process_shortfall_csv
        output_path = process_shortfall_csv(input_csv=input_filename)
        return {
            "status": "success",
            "message": "Batch operational shortfall forecasting completed successfully.",
            "output_file": output_path
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing operational CSV: {str(e)}"
        )
