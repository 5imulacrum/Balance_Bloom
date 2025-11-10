from flask import Blueprint, request, jsonify, current_app
import os
import requests

api_bp = Blueprint("api", __name__, url_prefix="/api")

@api_bp.route("/recipes", methods=["GET"])
def api_recipes():
    diet = request.args.get("diet", "")
    time = request.args.get("maxReadyTime", "")
    api_key = current_app.config.get("SPOONACULAR_KEY") or None
    if not api_key:
        api_key = os.environ.get("SPOONACULAR_KEY")
    if not api_key:
        return jsonify({"error": "Missing API key"}), 500
    url = f"https://api.spoonacular.com/recipes/complexSearch?number=6&addRecipeInformation=true&addRecipeNutrition=true&apiKey={api_key}"
    if diet:
        url += f"&diet={diet}"
    if time:
        url += f"&maxReadyTime={time}"
    try:
        r = requests.get(url)
        r.raise_for_status()
        data = r.json()
        return jsonify(data.get("results", []))
    except Exception as e:
        return jsonify({"error": str(e)}), 500