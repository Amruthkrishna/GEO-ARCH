from pathlib import Path

import numpy as np
import pandas as pd
import rasterio
from rasterio.transform import xy
from pyproj import Transformer
import geopandas as gpd
from shapely.geometry import Point


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_CSV = (
    BASE_DIR
    / "output"
    / "MOIL_prospectivity_predictions_100m.csv"
)

OUTPUT_DIR = BASE_DIR / "output" / "master"

RASTER_DIR = OUTPUT_DIR / "rasters"

GRID_DIR = (
    BASE_DIR.parent.parent
    / "moil-ai"
    / "data"
    / "processed"
    / "grids"
)

# ============================================================
# EXPECTED DISTRICTS
# ============================================================

DISTRICTS = [
    "Balaghat",
    "Bhandara",
    "Chhindwara",
    "Nagpur",
]


EXPECTED_COUNTS = {
    "Balaghat": 924269,
    "Bhandara": 469880,
    "Chhindwara": 1180942,
    "Nagpur": 992824,
}


# ============================================================
# EXPECTED INPUT COLUMNS
# ============================================================

REQUIRED_COLUMNS = [
    "prediction_cell_id",
    "district",
    "row",
    "col",
    "x_utm_m",
    "y_utm_m",
    "prospectivity",
    "prospectivity_class",
]


# ============================================================
# TIER STANDARDIZATION
# ============================================================

TIER_MAP = {
    "Barren": "Very Low",
    "Low Potential": "Low",
    "Moderate": "Moderate",
    "Prospective": "High",
    "High Priority": "Very High",
}


# ============================================================
# VALIDATION
# ============================================================

def validate_input(df):

    print("\n=== INPUT VALIDATION ===")

    missing = [
        c for c in REQUIRED_COLUMNS
        if c not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing required columns: {missing}"
        )

    if len(df) != sum(EXPECTED_COUNTS.values()):
        raise ValueError(
            f"Unexpected row count: {len(df):,}"
        )

    duplicate_ids = df[
        "prediction_cell_id"
    ].duplicated().sum()

    if duplicate_ids:
        raise ValueError(
            f"Duplicate prediction_cell_id values: "
            f"{duplicate_ids}"
        )

    if df["prospectivity"].isna().any():
        raise ValueError(
            "Missing prospectivity probabilities found."
        )

    if not (
        (df["prospectivity"] >= 0).all()
        and
        (df["prospectivity"] <= 1).all()
    ):
        raise ValueError(
            "Prospectivity values outside [0,1]."
        )

    districts = set(df["district"].unique())

    if districts != set(DISTRICTS):
        raise ValueError(
            f"Unexpected district set: {districts}"
        )

    for district, expected in EXPECTED_COUNTS.items():

        actual = int(
            (df["district"] == district).sum()
        )

        if actual != expected:
            raise ValueError(
                f"{district}: expected "
                f"{expected:,}, got {actual:,}"
            )

    print("Rows:", f"{len(df):,}")
    print("Duplicates:", duplicate_ids)
    print("Districts:", sorted(districts))
    print("Probability range:",
          df["prospectivity"].min(),
          "→",
          df["prospectivity"].max())

    print("Input validation: PASS")


# ============================================================
# STANDARDIZE TIERS
# ============================================================

def standardize_tiers(df):

    print("\n=== TIER STANDARDIZATION ===")

    unknown = set(
        df["prospectivity_class"].dropna().unique()
    ) - set(TIER_MAP)

    if unknown:
        raise ValueError(
            f"Unknown tier values: {unknown}"
        )

    df["prospectivity_tier"] = (
        df["prospectivity_class"]
        .map(TIER_MAP)
    )

    if df["prospectivity_tier"].isna().any():
        raise ValueError(
            "Tier standardization produced missing values."
        )

    print(
        df["prospectivity_tier"]
        .value_counts()
        .reindex(
            [
                "Very Low",
                "Low",
                "Moderate",
                "High",
                "Very High",
            ],
            fill_value=0,
        )
    )

    return df


# ============================================================
# MASTER CSV
# ============================================================

def build_master_csv(df):

    output = OUTPUT_DIR / "combined_master.csv"

    columns = [
        "prediction_cell_id",
        "district",
        "row",
        "col",
        "x_utm_m",
        "y_utm_m",
        "prospectivity",
        "prospectivity_tier",
    ]

    master = df[columns].copy()

    master.to_csv(
        output,
        index=False,
    )

    print(
        "\nMaster CSV written:",
        output,
    )

    print(
        "Rows:",
        f"{len(master):,}",
    )


# ============================================================
# GEOJSON
# ============================================================

def build_geojson(df):

    print("\n=== BUILDING GEOJSON ===")

    transformer = Transformer.from_crs(
        "EPSG:32644",
        "EPSG:4326",
        always_xy=True,
    )

    lon, lat = transformer.transform(
        df["x_utm_m"].to_numpy(),
        df["y_utm_m"].to_numpy(),
    )

    geo_df = pd.DataFrame({
        "prediction_cell_id":
            df["prediction_cell_id"].values,

        "district":
            df["district"].values,

        "prospectivity":
            df["prospectivity"].values,

        "tier":
            df["prospectivity_tier"].values,

        "longitude":
            lon,

        "latitude":
            lat,
    })

    geometry = [
        Point(x, y)
        for x, y in zip(lon, lat)
    ]

    gdf = gpd.GeoDataFrame(
        geo_df,
        geometry=geometry,
        crs="EPSG:4326",
    )

    output = OUTPUT_DIR / "combined_master.geojson"

    gdf.to_file(
        output,
        driver="GeoJSON",
    )

    print(
        "GeoJSON written:",
        output,
    )

    print(
        "Features:",
        f"{len(gdf):,}",
    )


# ============================================================
# DISTRICT GEOTIFF
# ============================================================

def build_district_raster(
    df,
    district,
):

    print(
        f"\n=== BUILDING {district} GEOTIFF ==="
    )

    grid_path = (
        GRID_DIR
        / f"{district.lower()}_100m.tif"
    )

    if not grid_path.exists():
        raise FileNotFoundError(
            f"Authoritative grid missing: {grid_path}"
        )

    with rasterio.open(grid_path) as src:

        width = src.width
        height = src.height

        transform = src.transform

        grid_data = src.read(1)

        grid_nodata = src.nodata

        print("Grid:", width, "x", height)
        print("Grid CRS:", src.crs)
        print("Grid resolution:", src.res)

    district_df = df[
        df["district"] == district
    ].copy()

    expected = EXPECTED_COUNTS[district]

    if len(district_df) != expected:
        raise ValueError(
            f"{district}: expected {expected:,} "
            f"rows, got {len(district_df):,}"
        )

    # --------------------------------------------------------
    # Convert prediction row/col to local raster positions.
    #
    # The prediction CSV uses its own local row/col numbering.
    # We normalize by the minimum observed index so that the
    # first prediction cell corresponds to raster index 0.
    # --------------------------------------------------------

    rows = district_df["row"].to_numpy(np.int64)
    cols = district_df["col"].to_numpy(np.int64)

    # --------------------------------------------------------
    # Bounds validation
    # --------------------------------------------------------

    if rows.min() < 0 or rows.max() >= height:
        raise ValueError(
            f"{district}: row indices exceed "
            f"authoritative raster."
        )

    if cols.min() < 0 or cols.max() >= width:
        raise ValueError(
            f"{district}: column indices exceed "
            f"authoritative raster."
        )

    # --------------------------------------------------------
    # Duplicate cell validation
    # --------------------------------------------------------

    cell_pairs = pd.DataFrame({
        "row": rows,
        "col": cols,
    })

    duplicates = cell_pairs.duplicated().sum()

    if duplicates:
        raise ValueError(
            f"{district}: {duplicates} duplicate "
            f"raster cells."
        )

    # --------------------------------------------------------
    # Create NoData raster
    # --------------------------------------------------------

    raster = np.full(
        (height, width),
        -9999.0,
        dtype=np.float32,
    )

    raster[rows, cols] = (
        district_df["prospectivity"]
        .to_numpy(dtype=np.float32)
    )

    # --------------------------------------------------------
    # If authoritative grid has a NoData mask,
    # ensure cells outside the district remain NoData.
    # --------------------------------------------------------

    if grid_nodata is not None:

        valid_grid = (
            grid_data != grid_nodata
        )

        raster[~valid_grid] = -9999.0

    # --------------------------------------------------------
    # Output profile
    # --------------------------------------------------------

    output = (
        RASTER_DIR
        / f"{district.lower()}_prospectivity.tif"
    )

    with rasterio.open(
        output,
        "w",
        driver="GTiff",
        height=height,
        width=width,
        count=1,
        dtype="float32",
        crs="EPSG:32644",
        transform=transform,
        nodata=-9999.0,
        compress="deflate",
        predictor=2,
    ) as dst:

        dst.write(
            raster,
            1,
        )

        dst.set_band_description(
            1,
            "Prospectivity probability",
        )

    # --------------------------------------------------------
    # Validate output
    # --------------------------------------------------------

    with rasterio.open(output) as check:

        data = check.read(1)

        valid = data != -9999.0

        print("Output:", output)
        print("Size:", check.width, "x", check.height)
        print("CRS:", check.crs)
        print("Resolution:", check.res)
        print("NoData:", check.nodata)
        print("Valid cells:", int(valid.sum()))

        if int(valid.sum()) != expected:
            raise ValueError(
                f"{district}: output valid-cell count "
                f"{int(valid.sum()):,} != "
                f"{expected:,}"
            )

        vals = data[valid]

        print(
            "Probability range:",
            float(vals.min()),
            "→",
            float(vals.max()),
        )

    print(
        f"{district}: GeoTIFF PASS"
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("MODEL 1 — MASTER OUTPUT BUILDER")
    print("=" * 70)

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    RASTER_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    if not INPUT_CSV.exists():
        raise FileNotFoundError(
            f"Prediction file not found: {INPUT_CSV}"
        )

    print("\nReading prediction output...")

    df = pd.read_csv(INPUT_CSV)

    validate_input(df)

    df = standardize_tiers(df)

    build_master_csv(df)

    build_geojson(df)

    for district in DISTRICTS:

        build_district_raster(
            df,
            district,
        )

    print("\n" + "=" * 70)
    print("✅ MASTER OUTPUT BUILD COMPLETE")
    print("=" * 70)


if __name__ == "__main__":
    main()
