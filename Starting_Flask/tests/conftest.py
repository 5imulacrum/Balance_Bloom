# tests/conftest.py
import os

# MUST run at import time before any test modules import bloom
os.environ.setdefault("MONGO_URI", "mongodb://localhost:27017/test_db")

# Optional but recommended: use mongomock to avoid needing a real MongoDB
try:
    import pymongo
    import mongomock
except Exception:
    pymongo = None
    mongomock = None

if pymongo and mongomock:
    _ORIG = pymongo.MongoClient
    pymongo.MongoClient = mongomock.MongoClient

    # restore at process exit (optional)
    import atexit
    def _restore():
        try:
            pymongo.MongoClient = _ORIG
        except Exception:
            pass
    atexit.register(_restore)
