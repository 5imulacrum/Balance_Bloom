from flask import Blueprint, request, jsonify, current_app
import os
import requests
from flask_cors import cross_origin
from pymongo import MongoClient

api_bp = Blueprint("api", __name__, url_prefix="/api")

def send_favorites():
    uri = current_app.config.get("MONGO_URI")
    client = MongoClient(uri, tz_aware=True)
    db_recipe = client["Recipes"]
    return db_recipe["Favorites"]

@api_bp.route("/recipe", methods=["GET"])
@cross_origin(origin="http://localhost:3000")
def api_recipes():
    diet = request.args.get("diet", "")
    time = request.args.get("maxReadyTime", "")
    mealType = request.args.get("type", "")  
    api_key = current_app.config.get("SPOONACULAR_KEY") or None
    if not api_key:
        api_key = os.environ.get("SPOONACULAR_KEY")
    if not api_key:
        return jsonify({"error": "Missing API key"}), 500
    url = f"https://api.spoonacular.com/recipes/complexSearch?number=12&addRecipeInformation=true&addRecipeNutrition=true&sort=random&apiKey={api_key}"
    if diet:
        url += f"&diet={diet}"
    if time:
        url += f"&maxReadyTime={time}"
    if mealType:
        url += f"&type={mealType}"
    try:
        r = requests.get(url)
        r.raise_for_status()
        data = r.json()
        return jsonify(data.get("results", []))
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@api_bp.route("/recipe/fetch-favorites", methods=["GET", "POST"])
def update_favorites(): # will be expanded upon to handle updates to database
    pass