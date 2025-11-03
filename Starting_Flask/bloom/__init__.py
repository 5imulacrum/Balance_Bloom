#This will be for initializing the Flask app.
#Also for registering blueprints and extensions.
from flask import Flask
from .config import Config
from .extensions import init_extensions
from .utils import current_user_id, get_user_by_id
from .auth.routes import auth_bp
from .account.routes import account_bp
from .journal.journal_routes import journal_bp
from .cycle.cycle_tracker_routes import cycle_bp
from .main.routes import main_bp
from .api.routes import api_bp

def create_app(config_object=None):
    app = Flask(
        __name__,
        template_folder= "templates",  # let blueprints or global project/templates be used
        static_folder= "static",
        static_url_path="/static",
    )

    app.config.from_object(config_object or Config)
    init_extensions(app)
    @app.context_processor
    def inject_user():
        uid = current_user_id()
        if not uid:
            return {"user": None}
        user = get_user_by_id(uid)
        return {"user": user}
    #init_db_collections(app)

    #registering blueprints.
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(account_bp)
    app.register_blueprint(journal_bp)
    app.register_blueprint(cycle_bp)
    app.register_blueprint(api_bp)

    return app