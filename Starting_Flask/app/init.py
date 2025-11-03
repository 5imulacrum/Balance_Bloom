#This will be for initializing the Flask app.
#Also for registering blueprints and extensions.
from flask import Flask
from .config import load_config
from .extensions import init_extensions
from .main import main_bp

def create_app(config_object: str | None = None):
    app = Flask(
        __name__,
        template_folder=None,  # let blueprints or global project/templates be used
        static_folder=None,
        static_url_path="/static",
    )

    load_config(app, config_object)
    init_extensions(app)

    app.register_blueprint(main_bp)

    return app