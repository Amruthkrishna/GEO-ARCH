from pathlib import Path

import folium
import numpy as np
import rasterio
from branca.element import MacroElement, Template
from folium.raster_layers import ImageOverlay
from rasterio.warp import transform_bounds


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

RASTER_DIR = BASE_DIR / "output" / "master" / "rasters"
OUTPUT_DIR = BASE_DIR / "output" / "master"

OUTPUT_HTML = OUTPUT_DIR / "prospectivity_heatmap.html"


# ============================================================
# DISTRICTS
# ============================================================

DISTRICTS = {
    "Balaghat": RASTER_DIR / "balaghat_prospectivity.tif",
    "Bhandara": RASTER_DIR / "bhandara_prospectivity.tif",
    "Chhindwara": RASTER_DIR / "chhindwara_prospectivity.tif",
    "Nagpur": RASTER_DIR / "nagpur_prospectivity.tif",
}


# ============================================================
# CONVERT RASTER TO RGBA
# ============================================================

def raster_to_rgba(path):

    with rasterio.open(path) as src:

        data = src.read(1)
        bounds = src.bounds
        crs = src.crs

    valid = (
        (data != -9999)
        & np.isfinite(data)
    )

    rgba = np.zeros(
        (data.shape[0], data.shape[1], 4),
        dtype=np.uint8,
    )

    # Transparent background
    rgba[:, :, 3] = 0

    # --------------------------------------------------------
    # HIGH-CONTRAST PROSPECTIVITY COLORS
    # --------------------------------------------------------

    # Very Low: deep blue
    mask = valid & (data < 0.20)

    rgba[mask, 0] = 0
    rgba[mask, 1] = 70
    rgba[mask, 2] = 180
    rgba[mask, 3] = 220

    # Low: bright green
    mask = valid & (data >= 0.20) & (data < 0.40)

    rgba[mask, 0] = 40
    rgba[mask, 1] = 190
    rgba[mask, 2] = 60
    rgba[mask, 3] = 220

    # Moderate: bright yellow
    mask = valid & (data >= 0.40) & (data < 0.60)

    rgba[mask, 0] = 255
    rgba[mask, 1] = 235
    rgba[mask, 2] = 0
    rgba[mask, 3] = 220

    # High: strong orange
    mask = valid & (data >= 0.60) & (data < 0.80)

    rgba[mask, 0] = 255
    rgba[mask, 1] = 120
    rgba[mask, 2] = 0
    rgba[mask, 3] = 230

    # Very High: deep red
    mask = valid & (data >= 0.80)

    rgba[mask, 0] = 220
    rgba[mask, 1] = 0
    rgba[mask, 2] = 0
    rgba[mask, 3] = 240

    # --------------------------------------------------------
    # Convert UTM bounds to latitude/longitude
    # --------------------------------------------------------

    bounds4326 = transform_bounds(
        crs,
        "EPSG:4326",
        bounds.left,
        bounds.bottom,
        bounds.right,
        bounds.top,
    )

    west, south, east, north = bounds4326

    leaflet_bounds = [
        [south, west],
        [north, east],
    ]

    return rgba, leaflet_bounds

# ============================================================
# LEGEND
# ============================================================

def add_legend(m):

    legend_html = """
    {% macro html(this, kwargs) %}

    <div style="
        position: fixed;
        bottom: 30px;
        left: 30px;
        width: 200px;
        z-index: 9999;
        font-size: 14px;
        background-color: white;
        border: 2px solid grey;
        border-radius: 6px;
        padding: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    ">

        <div style="
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 8px;
        ">
            Manganese Prospectivity
        </div>

        <div>
            <span style="
                display:inline-block;
                width:20px;
                height:14px;
                background:#0046b4;
                margin-right:6px;
            "></span>
            Very Low (&lt; 0.20)
        </div>

        <div>
            <span style="
                display:inline-block;
                width:20px;
                height:14px;
                background:#28be3c;
                margin-right:6px;
            "></span>
            Low (0.20–0.40)
        </div>

        <div>
            <span style="
                display:inline-block;
                width:20px;
                height:14px;
                background:#ffeb00;
                margin-right:6px;
            "></span>
            Moderate (0.40–0.60)
        </div>

        <div>
            <span style="
                display:inline-block;
                width:20px;
                height:14px;
                background:#ff7800;
                margin-right:6px;
            "></span>
            High (0.60–0.80)
        </div>

        <div>
            <span style="
                display:inline-block;
                width:20px;
                height:14px;
                background:#dc0000;
                margin-right:6px;
            "></span>
            Very High (≥ 0.80)
        </div>

        <div style="
            margin-top:10px;
            font-size:11px;
            color:#555;
        ">
            AI-assisted mineral prospectivity.<br>
            Not confirmed reserves.
        </div>

    </div>

    {% endmacro %}
    """

    macro = MacroElement()

    macro._template = Template(legend_html)

    m.get_root().add_child(macro)


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("MODEL 1 — INTERACTIVE PROSPECTIVITY HEATMAP")
    print("=" * 70)

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    district_centers = []

    print("\nPreparing district raster overlays...")

    # --------------------------------------------------------
    # Read all district rasters
    # --------------------------------------------------------

    for district, raster_path in DISTRICTS.items():

        if not raster_path.exists():

            raise FileNotFoundError(
                f"Missing raster for {district}: {raster_path}"
            )

        print(f"\n{district}")

        rgba, bounds = raster_to_rgba(
            raster_path
        )

        south, west = bounds[0]
        north, east = bounds[1]

        center_lat = (
            south + north
        ) / 2

        center_lon = (
            west + east
        ) / 2

        district_centers.append(
            (center_lat, center_lon)
        )

        print(
            f"  Image size : "
            f"{rgba.shape[1]} x {rgba.shape[0]}"
        )

        print(
            f"  Bounds     : {bounds}"
        )

    # --------------------------------------------------------
    # Calculate map center
    # --------------------------------------------------------

    lat = np.mean(
        [center[0] for center in district_centers]
    )

    lon = np.mean(
        [center[1] for center in district_centers]
    )

    # --------------------------------------------------------
    # Create map
    # --------------------------------------------------------

    m = folium.Map(
        location=[lat, lon],
        zoom_start=8,
        tiles=None,
        control_scale=True,
    )

    # Esri World Street Map
    folium.TileLayer(
        tiles=(
            "https://server.arcgisonline.com/"
            "ArcGIS/rest/services/"
            "World_Street_Map/"
            "MapServer/tile/{z}/{y}/{x}"
        ),
        attr=(
            "Esri, HERE, Garmin, "
            "(c) OpenStreetMap contributors, "
            "and the GIS User Community"
        ),
        name="Esri World Street Map",
        overlay=False,
        control=True,
    ).add_to(m)

    # --------------------------------------------------------
    # Add district overlays
    # --------------------------------------------------------

    print("\nAdding district layers...")

    for district, raster_path in DISTRICTS.items():

        rgba, bounds = raster_to_rgba(
            raster_path
        )

        layer = folium.FeatureGroup(
            name=district,
            show=True,
        )

        ImageOverlay(
            image=rgba,
            bounds=bounds,
            opacity=0.90,
            interactive=False,
            cross_origin=False,
            zindex=1,
        ).add_to(layer)

        layer.add_to(m)

        print(
            f"  {district}: added"
        )

    # --------------------------------------------------------
    # Layer control
    # --------------------------------------------------------

    folium.LayerControl(
        collapsed=False,
    ).add_to(m)

    # --------------------------------------------------------
    # Legend
    # --------------------------------------------------------

    add_legend(m)

    # --------------------------------------------------------
    # Scientific information box
    # --------------------------------------------------------

    note = """
    <div style="
        position: fixed;
        top: 10px;
        right: 10px;
        z-index: 9999;
        background: white;
        padding: 10px 14px;
        border-radius: 5px;
        border: 1px solid #aaa;
        font-size: 12px;
        max-width: 320px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    ">

        <b>
            Model 1 — Manganese Mineral Prospectivity
        </b>

        <br><br>

        AI-assisted probability based on
        satellite-derived, geological and spatial
        proxy features.

        <br><br>

        <b>Important:</b>

        Prospectivity indicates areas warranting
        further geological investigation.

        It does not confirm underground manganese
        reserves.

    </div>
    """

    m.get_root().html.add_child(
        folium.Element(note)
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    m.save(
        OUTPUT_HTML
    )

    print("\n" + "=" * 70)
    print("HEATMAP COMPLETE")
    print("=" * 70)

    print(
        f"Output: {OUTPUT_HTML}"
    )

    print("=" * 70)


# ============================================================
# ENTRY POINT
# ============================================================

if __name__ == "__main__":
    main()
