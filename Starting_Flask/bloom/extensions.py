# add or extend with real extensions you use (Flask-Login, SQLAlchemy, Migrate, Mail, etc.)
#import os
from pymongo import MongoClient, ASCENDING
from flask_cors import CORS

client = None
db = None

def init_extensions(app):
    global client, db
    CORS(app)
    # Initialize other extensions here if you add them later (e.g., Flask-Login)
    uri = app.config.get("MONGO_URI")
    if not uri:
        raise RuntimeError("MONGO_URI not set")
    client = MongoClient(uri, tz_aware=True, serverSelectionTimeoutMS=5000)
    try:
        client.admin.command("ping")
        print("Connected to MongoDB")
    except Exception as e:
        print("MongoDB connection failed:", e)
    # databases and collections used across app
    db = client["balance_bloom"]
    db.users.create_index([("email", ASCENDING)], unique=True)