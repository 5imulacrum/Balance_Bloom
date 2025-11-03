# add or extend with real extensions you use (Flask-Login, SQLAlchemy, Migrate, Mail, etc.)
from flask_cors import CORS

def init_extensions(app):
    CORS(app)
    # Initialize other extensions here if you add them later (e.g., Flask-Login)