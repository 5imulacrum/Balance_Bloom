#This will be for initializing the Flask app.
#Also for registering blueprints and extensions.
from flask import Flask

def create_app(config_object=None):
    app = Flask(__name__, static_folder="../static", template_folder="../templates")
    if config_object:
        app.config.from_object(config_object)

    # initialize extensions
    from .extensions import init_extensions
    init_extensions(app)

    # register blueprints
    from .main import main_bp
    app.register_blueprint(main_bp)
    # example: app.register_blueprint(api_bp, url_prefix='/api')

    return app