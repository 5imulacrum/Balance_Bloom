#This will be for initializing the Flask app.
#Also for registering blueprints and extensions.
from flask import Flask
from .config import load_config
from .extensions import init_extensions
from .main import main_bp

def create_app():
    app = Flask(
        __name__,
        template_folder= "templates",  # let blueprints or global project/templates be used
        static_folder= "static",
        static_url_path="/static",
    )

    load_config(app)
    init_extensions(app)
    init_db_collections(app)

    #registering blueprints.
    from .main import main_bp
    from .auth import auth_bp
    from .account import account_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(account_bp, url_prefix="/account")

    return app