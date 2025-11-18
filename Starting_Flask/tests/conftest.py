# tests/conftest.py
import os, sys, types

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)
    
# make sure create_app / Config sees a MONGO_URI value if it checks env
os.environ.setdefault("MONGO_URI", "mongodb://localhost:27017/test_db")

# optional: if mongomock is not installed, `pip install mongomock`
import mongomock

# Build a fake module to satisfy `from bloom.extensions import init_extensions`
fake_ext = types.ModuleType("bloom.extensions")

def init_extensions(app):
    # create a mongomock client and attach as module globals similar to real impl
    fake_ext._client = mongomock.MongoClient()
    fake_ext._db = fake_ext._client[app.config.get("MONGO_DBNAME", "balance_bloom")]

def get_db():
    if getattr(fake_ext, "_db", None) is None:
        raise RuntimeError("Database not initialized. Call init_extensions(app) from create_app().")
    return fake_ext._db

fake_ext.init_extensions = init_extensions
fake_ext.get_db = get_db

# Insert into sys.modules so "from bloom.extensions import ..." picks this up
sys.modules["bloom.extensions"] = fake_ext