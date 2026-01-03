import json
from pathlib import Path

# backend/data
DATA_DIR = Path(__file__).resolve().parents[2] / "data"
GTM_FILE = DATA_DIR / "gtm_output.json"

def load_gtm_data():
    if not GTM_FILE.exists():
        raise FileNotFoundError(f"gtm_output.json not found at {GTM_FILE}")

    with open(GTM_FILE, "r", encoding="utf-8") as f:
        return json.load(f)