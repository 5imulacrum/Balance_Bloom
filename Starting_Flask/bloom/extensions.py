# add or extend with real extensions you use (Flask-Login, SQLAlchemy, Migrate, Mail, etc.)
#import os
from pymongo import MongoClient, ASCENDING
from flask_cors import CORS

_client = None
_db = None

def init_extensions(app):
    global _client, _db
    CORS(app)

    # Initialize other extensions here if you add them later (e.g., Flask-Login)
    uri = app.config.get("MONGO_URI")
    if not uri:
        raise RuntimeError("MONGO_URI not set")
    _client = MongoClient(uri, tz_aware=True, serverSelectionTimeoutMS=5000)
    try:
        _client.admin.command("ping")
        print("Connected to MongoDB")
    except Exception as e:
        print("MongoDB connection failed:", e)

    # databases and collections used across app
    db_name = app.config.get("MONGO_DBNAME", "balance_bloom")
    _db = _client["balance_bloom"]
    _db.users.create_index([("email", ASCENDING)], unique=True)

def get_db():
    if _db is None:
        raise RuntimeError("Database not initialized. Call init_extensions(app) from create_app().")
    return _db