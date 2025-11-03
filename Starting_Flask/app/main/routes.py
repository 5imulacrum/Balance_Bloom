from flask import render_template, current_app
from . import main_bp
from ..utils import get_csrf_token  # import helpers as needed

@main_bp.route('/')
def home():
    return render_template('home.html')