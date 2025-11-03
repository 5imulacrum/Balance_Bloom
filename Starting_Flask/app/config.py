import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
_dotenv_path = BASE_DIR / ".env"
load_dotenv(_dotenv_path)

def load_config(app, config_object=None):
    # minimal / direct env-based config kept from your app.py
    app.secret_key = os.getenv("FLASK_SECRET", "BLOOM")
    app.config["REACT_BUILD_DIR"] = str(BASE_DIR / "Recipe_React" / "build")
    app.config["STARTING_FLASK"] = str(BASE_DIR)
    app.config["MONGO_URI"] = os.getenv("MONGO_URI")