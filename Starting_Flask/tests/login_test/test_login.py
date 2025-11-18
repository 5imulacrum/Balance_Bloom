from werkzeug.security import generate_password_hash
from bson import ObjectId
from datetime import datetime, timezone

LOGIN_URL = "/login"

def test_login_get_page_debug(client):
    resp = client.get("/login")
    print("GET /login status:", resp.status_code)
    print("GET /login body snippet:", resp.data.decode("utf-8")[:400])
    assert resp.status_code == 200

def test_login_post_debug(client):
    resp = client.post("/login", data={"email": "", "password": ""}, follow_redirects=False)
    print("POST /login status:", resp.status_code)
    print("POST /login headers:", dict(resp.headers))
    # If it's a redirect, show Location
    if resp.status_code in (301, 302, 303, 307):
        print("Location:", resp.headers.get("Location"))

def make_user_doc(email="user@example.com", password="secret", with_hash=True, deactivated=False):
    """Return a user document shaped like your app expects."""
    doc = {
        "_id": ObjectId(),
        "email": email.lower().strip(),
        "deactivated": deactivated,
    }
    if with_hash:
        doc["password_hash"] = generate_password_hash(password)
    return doc


def get_flash_messages_from_session(client):
    """Helper: return list of flashed message strings from the test client session."""
    with client.session_transaction() as sess:
        flashes = sess.get("_flashes", [])  # list of (category, message)
    return [msg for category, msg in flashes]


def test_login_missing_fields(client, db):
    resp = client.post(LOGIN_URL, data={"email": "", "password": ""}, follow_redirects=False)
    assert resp.status_code in (302, 303)
    flashes = get_flash_messages_from_session(client)
    assert any("Please provide both email and password." in f for f in flashes)


def test_login_nonexistent_user(client, db):
    db.get_collection("users").delete_many({})
    resp = client.post(LOGIN_URL, data={"email": "noone@example.com", "password": "x"}, follow_redirects=False)
    assert resp.status_code in (302, 303)
    flashes = get_flash_messages_from_session(client)
    assert any("No account found for that email." in f for f in flashes)


def test_login_no_password_hash(client, db):
    user = make_user_doc(with_hash=False)
    db.get_collection("users").insert_one(user)

    resp = client.post(LOGIN_URL, data={"email": user["email"], "password": "anything"}, follow_redirects=False)
    assert resp.status_code in (302, 303)
    flashes = get_flash_messages_from_session(client)
    assert any("Account has no password set. Contact support." in f for f in flashes)


def test_login_wrong_password(client, db):
    user = make_user_doc(password="rightpass")
    db.get_collection("users").insert_one(user)

    resp = client.post(LOGIN_URL, data={"email": user["email"], "password": "wrongpass"}, follow_redirects=False)
    assert resp.status_code in (302, 303)
    flashes = get_flash_messages_from_session(client)
    assert any("Invalid email or password." in f for f in flashes)


def test_login_success_sets_session_and_updates_last_login(client, db):
    user = make_user_doc(password="correct")
    users_coll = db.get_collection("users")
    users_coll.insert_one(user)

    resp = client.post(LOGIN_URL, data={"email": user["email"], "password": "correct"}, follow_redirects=False)
    assert resp.status_code in (302, 303)

    # flashed message
    flashes = get_flash_messages_from_session(client)
    assert any("Logged in." in f for f in flashes)

    # Verify session contains the user id
    with client.session_transaction() as sess:
        assert sess.get("user_id") == str(user["_id"])

    # Verify last_login_at was updated in DB and is recent (UTC)
    stored = users_coll.find_one({"_id": user["_id"]})

    stored_dt = stored["last_login_at"]
    # If the DB returned a naive datetime, assume it's UTC and make it aware
    if stored_dt.tzinfo is None:
        stored_dt = stored_dt.replace(tzinfo=timezone.utc)

    now = datetime.now(timezone.utc)
    delta = now - stored_dt
    assert 0 <= delta.total_seconds() < 60
