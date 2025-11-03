from flask import render_template, current_app
from . import main_bp
from ..utils import get_csrf_token  # import helpers as needed

@main_bp.route('/')
def home():
    return render_template('home.html')

@main_bp.route("/about")
def about():
    return render_template("about.html")

@main_bp.route("/img/<path:filename>")
def image(filename):
    # uses project/static or a dedicated image folder; adjust as needed
    # if you previously had STARTING_FLASK / "img", ensure config exposes that path
    return send_from_directory(current_app.static_folder, f"img/{filename}")
