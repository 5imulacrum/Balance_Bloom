from flask import Blueprint, render_template, send_from_directory, current_app, url_for
from ..utils import current_user_id
import os

main_bp = Blueprint("main", __name__, url_prefix="")

@main_bp.route("/")
def home():
    return render_template("home.html")

@main_bp.route("/about")
def about():
    return render_template("about.html")

@main_bp.route("/faq")
def faq():
    return render_template("faq.html")

@main_bp.route("/img/<path:filename>")
def image(filename):
    return send_from_directory(current_app.root_path + "/img", filename)

# React static serving
@main_bp.route("/recipe/static/<path:path>")
def react_static(path):
    return send_from_directory(current_app.config["REACT_BUILD_DIR"] + "/static", path)

@main_bp.route("/manifest.json")
def manifest():
    return send_from_directory(current_app.config["REACT_BUILD_DIR"], "manifest.json")

@main_bp.route("/favicon.ico")
def favicon():
    return send_from_directory(current_app.config["REACT_BUILD_DIR"], "favicon.ico")

@main_bp.route("/logo192.png")
def logo192():
    return send_from_directory(current_app.config["REACT_BUILD_DIR"], "logo192.png")

@main_bp.route("/recipe", defaults={"path": ""})
@main_bp.route("/recipe/<path:path>")
def serve_react(path):
    return send_from_directory(current_app.config["REACT_BUILD_DIR"], "index.html")