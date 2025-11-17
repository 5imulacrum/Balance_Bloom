# tests/conftest.py
import os

# 1) Ensure the environment variable exists BEFORE any test imports your app package.
# pytest imports this conftest first, so this guarantees MONGO_URI is present.
os.environ.setdefault("MONGO_URI", "mongodb://localhost:27017/test_db")

# 2) Optional but recommended: avoid real network DB connections during tests.
# Install mongomock: pip install mongomock
# This replaces pymongo.MongoClient with mongomock.MongoClient so create_app
# can call it safely without a running MongoDB.
"""
try:
    import mongomock
    import pymongo
    from _pytest.monkeypatch import MonkeyPatch

    # Use an autouse fixture to patch MongoClient for the whole test session
    import pytest

    @pytest.fixture(scope="session", autouse=True)
    def use_mongomock(monkeypatch):
        monkeypatch.setattr(pymongo, "MongoClient", mongomock.MongoClient)
        yield
except Exception:
    # If mongomock is not installed we just proceed — at least MONGO_URI is set.
    pass
"""