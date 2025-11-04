from datetime import datetime, timezone, time, timedelta
from pathlib import Path
from flask import Flask, render_template, request, jsonify, redirect, url_for, flash, session, send_from_directory, abort
import os, secrets, requests
from dotenv import load_dotenv

import ssl, smtplib, traceback
from email.message import EmailMessage
import uuid
import hashlib, base64
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from pymongo import MongoClient, ASCENDING
from bson.objectid import ObjectId
from flask_cors import CORS


#from forms import ContactForm
#To set up Mongo connection

STARTING_FLASK = Path(__file__).resolve().parent
load_dotenv(STARTING_FLASK / ".env")
REACT_BUILD_DIR = os.path.join(STARTING_FLASK, "Recipe_React", "build")

app = Flask(
    __name__,
    template_folder=str(STARTING_FLASK / "templates"),  # where the html files are
    static_folder=str(STARTING_FLASK / "static"), # where the css files are
    static_url_path="/static",
)
CORS(app)

app.secret_key = os.getenv("FLASK_SECRET", "BLOOM")

uri = os.getenv("MONGO_URI")
if not uri:
    raise RuntimeError("MONGO_URI is not set. check if it's in .env")

client = MongoClient(uri, tz_aware=True, serverSelectionTimeoutMS=5000)

try:
    client.admin.command("ping")
    print("Connected to MongoDB")
except Exception as err:
    print("MongoDB connection failed:", err)

db = client["balance_bloom"]
users = db["users"]
users.create_index([("email", ASCENDING)], unique=True)

dbJOURNAL = client["Mood_Journal"]
journal_entries = dbJOURNAL["Journal_entry"]

#dbRECIPES = client["Recipes"]
#recipe_favs = dbRECIPES["Favorites"]

dbCYCLE = client["Cycle_Tracker"]
cycle_entries = dbCYCLE["Cycle_entry"]

#Account Helpers
def current_user_id():
    uid = session.get("user_id")
    try:
        return ObjectId(uid) if uid else None
    except Exception:
        return None

def get_user_by_id(_id):
    if not _id:
        return None
    return users.find_one({"_id": _id, "deactivated": {"$ne": True}})

def get_user_by_email(email):
    return users.find_one({"email": email.lower().strip(), "deactivated": {"$ne": True}})

def get_user_by_id_p(_id):
    if not _id:
        return None
    return cycle_entries.find_one({"user_id": _id})

def humanize(dt):
    if not dt:
        return "—"
    return dt.strftime("%b %d, %Y • %I:%M %p")

def get_csrf_token():
    token = session.get("csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["csrf_token"] = token
    return token

def check_csrf():
    return request.form.get("csrf_token") == session.get("csrf_token")

def _hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()

def _make_reset_token() -> str:
    return secrets.token_urlsafe(32)

def _now_utc():
    return datetime.now(timezone.utc)

def send_real_email(to_email: str, subject: str, body: str):
    user = os.getenv("GMAIL_USER")
    pw = os.getenv("GMAIL_APP_PASSWORD")
    if not user or not pw:
        print("[EMAIL] Missing GMAIL_USER or GMAIL_APP_PASSWORD in .env")
        return False

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = user
    msg["To"] = to_email
    msg.set_content(body)

    try:
        context = ssl.create_default_context()
        with smtplib.SMTP("smtp.gmail.com", 587) as smtp:
            smtp.starttls(context=context)
            smtp.login(user, pw)
            smtp.send_message(msg)
        print(f"[EMAIL] Sent successfully to {to_email}")
        return True
    except Exception:
        print("[EMAIL] Failed to send:")
        traceback.print_exc()
        return False

RESET_TTL = timedelta(hours=2)
RECOVERY_TTL = timedelta(minutes=15)
RECOVERY_SEND_COOLDOWN = timedelta(seconds=60)

#Later add codes for these to other routes.
ALLOWED_EXTS = {".png", ".jpg", ".jpeg", ".gif"}

def allowed(filename: str) -> bool:
    _, ext = os.path.splitext(filename.lower())
    return ext in ALLOWED_EXTS
#Eventually change root to login page?
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/about")
def about():
    return render_template("about.html")

#SIGNUP
@app.route("/sign-up", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        first_name = request.form.get("first_name", "").strip()
        middle_initial = request.form.get("middle_initial", "").strip()
        last_name = request.form.get("last_name", "").strip()
        dob = request.form.get("dob", "").strip()
        email = request.form.get("email", "").lower().strip()
        password = request.form.get("password", "")
        
        if not (first_name and last_name and dob and email and password):
            flash("Please fill all required fields.", "error")
            return redirect(url_for("signup"))
        
        if get_user_by_email(email):
            flash("An account with that email already exists.", "error")
            return redirect(url_for("signup"))
        
        doc = {
            "first_name": first_name,
            "middle_initial": middle_initial,
            "last_name": last_name,
            "dob": dob,
            "email": email,
            "password_hash": generate_password_hash(password),
            "display_name": first_name,  # default display name
            "bio": "",
            "avatar_url": None,
            "created_at": datetime.now(timezone.utc),
            "last_login_at": datetime.now(timezone.utc),
            "deactivated": False,
        }
        
        res = users.insert_one(doc)
        session["user_id"] = str(res.inserted_id)
        flash("Welcome to Balance Bloom!", "success")

        return redirect(url_for("home"))
    return render_template("sign-up.html")

#LOGIN
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email", "").lower().strip()
        password = request.form.get("password", "")
        user = get_user_by_email(email)

        if not user or not check_password_hash(user["password_hash"], password):
            flash("Invalid email or password.", "error")
            return redirect(url_for("login"))

        session["user_id"] = str(user["_id"])
        users.update_one({"_id": user["_id"]}, {"$set": {"last_login_at": datetime.now(timezone.utc)}})
        flash("Logged in.", "success")

        return redirect(url_for("home"))
    return render_template("login.html")

@app.route("/img/<path:filename>")
def image(filename):
    return send_from_directory(STARTING_FLASK / "img", filename)

#ACCOUNT
@app.route("/account", methods=["GET"])
def account():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    user = get_user_by_id(uid)
    return render_template(
        "account.html",
        user=user,
        member_since=humanize(user.get("created_at")),
        last_seen=humanize(user.get("last_login_at")),
        csrf_token=get_csrf_token()
    )

@app.post("/account/profile")
def account_update_profile():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    user = get_user_by_id(uid)

    display_name = (request.form.get("display_name") or "").strip()
    bio = (request.form.get("bio") or "").strip()

    if not display_name:
        flash("Display name cannot be empty.", "error")
        return redirect(url_for("account"))

    users.update_one({"_id": user["_id"]}, {"$set": {"display_name": display_name, "bio": bio}})
    flash("Profile updated.", "success")
    return redirect(url_for("account"))

@app.post("/account/avatar", endpoint="account_update_avatar")
def account_update_avatar():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))

    if not check_csrf():
        abort(400)

    file = request.files.get("avatar")
    if not file or file.filename == "":
        flash("Please choose an image.", "error")
        return redirect(url_for("account"))

    if not allowed(file.filename):
        flash("Unsupported file type.", "error")
        return redirect(url_for("account"))

    ext = Path(file.filename).suffix.lower()
    filename = f"{uid}_{uuid.uuid4().hex}{ext}"

    rel_posix = Path("uploads") / "avatars" / secure_filename(filename)

    abs_path = Path(app.static_folder) / rel_posix
    abs_path.parent.mkdir(parents=True, exist_ok=True)

    file.save(str(abs_path))

    users.update_one(
        {"_id": uid},
        {"$set": {"avatar_url": url_for("static", filename=rel_posix.as_posix())},
         "$inc": {"avatar_version": 1}}
    )

    flash("Profile image updated!", "success")
    return redirect(url_for("account"))

@app.context_processor
def inject_globals():
    user = get_user_by_id(current_user_id())
    placeholder = url_for("static", filename="img/account-placeholder-image.png")

    avatar_url_header = placeholder
    if user and user.get("avatar_url"):
        v = user.get("avatar_version", 0)
        avatar_url_header = f'{user["avatar_url"]}?v={v}'

    return {"user": user, "avatar_url_header": avatar_url_header, "csrf_token": get_csrf_token()}

@app.post("/account/password", endpoint="account_update_password")
def account_update_password():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))

    user = get_user_by_id(uid)

    # CSRF check
    if not check_csrf():
        abort(400)

    current_password = (request.form.get("current_password") or "").strip()
    new_password     = (request.form.get("new_password") or "").strip()
    confirm_password = (request.form.get("confirm_password") or "").strip()

    if not current_password or not new_password:
        flash("Please fill out all password fields.", "error")
        return redirect(url_for("account"))

    if new_password != confirm_password:
        flash("New passwords do not match.", "error")
        return redirect(url_for("account"))

    if not check_password_hash(user["password_hash"], current_password):
        flash("Current password is incorrect.", "error")
        return redirect(url_for("account"))

    users.update_one({"_id": user["_id"]}, {"$set": {
        "password_hash": generate_password_hash(new_password)
    }})
    flash("Password updated.", "success")
    return redirect(url_for("account"))

@app.post("/account/logout")
def account_logout():
    session.clear()
    flash("You've been logged out.", "success")
    return redirect(url_for("home"))

@app.post("/account/deactivate")
def account_deactivate():
    uid = current_user_id()
    if not uid:
        flash("No account to deactivate.", "error")
        return redirect(url_for("login"))
    users.update_one({"_id": uid}, {"$set": {"deactivated": True}})
    session.clear()
    flash("Account deactivated. We're sorry to see you go 💔🥺", "success")
    return redirect(url_for("home"))

#RESET-PASS
@app.post("/auth/reset-password/start")
def reset_password_start():
    email = (request.form.get("email") or "").lower().strip()

    user = users.find_one({"email": email, "deactivated": {"$ne": True}})

    if user:
        raw = _make_reset_token()
        hashed = _hash_token(raw)
        expires = datetime.now(timezone.utc) + RESET_TTL

        users.update_one(
            {"_id": user["_id"]},
            {"$set": {"reset_token_hash": hashed, "reset_token_expires": expires}}
        )

        reset_url = url_for("reset_password_finish", token=raw, _external=True)

        body = f"""Hello Bloomer!
        
        You requested a password reset for your Balance Bloom account.
        Click the link below to reset it (valid for 2 hours):
        
        {reset_url}
        
        If you didn't request a password reset,
        please consider changing your password as your account may be compromised.
        
        If this is a mistake, please ignore this email.
        """
        send_real_email(
            to_email=email,
            subject="Balance Bloom password reset",
            body=body
        )

        print(f"[RESET] Sent reset link to {email}: {reset_url}")

    return jsonify({"ok": True})

@app.get("/auth/reset-password/finish")
def reset_password_finish():
    token = (request.args.get("token") or "").strip()
    if not token:
        flash("Invalid or expired reset link.", "error")
        return redirect(url_for("login"))
    return render_template("reset_password_finish.html", token=token)

@app.post("/auth/reset-password/finish")
def reset_password_finish_post():
    raw = (request.form.get("token") or "").strip()
    new_password = (request.form.get("new_password") or "").strip()
    confirm_password = (request.form.get("confirm_password") or "").strip()

    if not raw or not new_password or not confirm_password:
        flash("Please complete all fields.", "error")
        return redirect(url_for("reset_password_finish", token=raw))
    if new_password != confirm_password:
        flash("Passwords do not match.", "error")
        return redirect(url_for("reset_password_finish", token=raw))

    hashed = _hash_token(raw)
    now = datetime.now(timezone.utc)

    user = users.find_one({
        "reset_token_hash": hashed,
        "reset_token_expires": {"$gt": now},
        "deactivated": {"$ne": True}
    })
    if not user:
        flash("Invalid or expired reset link.", "error")
        return redirect(url_for("login"))

    users.update_one({"_id": user["_id"]}, {"$set": {
        "password_hash": generate_password_hash(new_password)
    }, "$unset": {
        "reset_token_hash": "",
        "reset_token_expires": ""
    }})

    flash("Your password has been updated. You can log in now.", "success")
    return redirect(url_for("login"))

#VERIFY EMAIL
@app.post("/send-recovery-code")
def send_recovery_code():
    """Send a one-time numeric code to a recovery email for the logged-in user.
    Expects JSON: { "email": "recovery@..." } (or form data). Returns 200 JSON for success.
    """
    uid = current_user_id()
    if not uid:
        return jsonify({"error": "auth required"}), 401

    data = request.get_json(silent=True) or request.form or {}
    email = (data.get("email") or "").strip().lower()
    if not email:
        return jsonify({"error": "missing email"}), 400

    if "@" not in email or "." not in email:
        return jsonify({"error": "invalid email"}), 400

    user = get_user_by_id(uid)
    if not user:
        return jsonify({"error": "user not found"}), 404

    account_email = (user.get("email") or "").strip().lower()
    if account_email and email == account_email:
        return jsonify({"error": "recovery_cannot_match_account"}), 400

    last_sent = user.get("recovery_code_sent_at")
    now = _now_utc()
    if last_sent and isinstance(last_sent, datetime) and (now - last_sent) < RECOVERY_SEND_COOLDOWN:
        return jsonify({"error": "rate_limited"}), 429

    raw_code = f"{secrets.randbelow(1000000):06d}"
    hashed = _hash_token(raw_code)
    expires = now + RECOVERY_TTL

    users.update_one({"_id": user["_id"]}, {"$set": {
        "recovery_email_pending": email,
        "recovery_code_hash": hashed,
        "recovery_code_expires": expires,
        "recovery_code_sent_at": now
    }})

    subject = "Your Balance Bloom recovery verification code"
    subject = "Balance Bloom recovery email verification"
    body = f"""Hello {user.get('display_name') or ''},

    A request was made to add email [{email}] as your recovery email for your Balance Bloom account.
    Confirm this email using the verification code below (valid for {int(RECOVERY_TTL.total_seconds()/60)} minutes):

    {raw_code}

    If you did not request this, please consider changing your password as your account may be compromised.

    If this is a mistake, ignore this message.
    """

    ok = send_real_email(to_email=email, subject=subject, body=body)
    if not ok:
        return jsonify({"error": "email_failed"}), 502

    return jsonify({"ok": True})

@app.post("/verify-recovery-code")
def verify_recovery_code():
    """Verify the code the user entered. Expects JSON { email, code }.
    Debug/defensive variant: logs matched/modified counts and attempts fallback.
    """
    uid = current_user_id()
    if not uid:
        return jsonify({"verified": False, "message": "auth required"}), 401

    data = request.get_json(silent=True) or request.form or {}
    email = (data.get("email") or "").strip().lower()
    code = (data.get("code") or "").strip()

    if not email or not code:
        return jsonify({"verified": False, "message": "Missing email or code"}), 400

    user = get_user_by_id(uid)
    if not user:
        return jsonify({"verified": False, "message": "User not found"}), 404

    print("[DEBUG] verify_recovery_code: session uid:", uid, "type:", type(uid))
    print("[DEBUG] verify_recovery_code: user['_id']:", user.get("_id"), "type:", type(user.get("_id")))
    print("[DEBUG] verify_recovery_code: pending_email in DB:", user.get("recovery_email_pending"))

    pending_email = (user.get("recovery_email_pending") or "").strip().lower()
    if pending_email != email:
        return jsonify({"verified": False, "message": "No pending verification for that email"}), 400

    code_hash = user.get("recovery_code_hash")
    expires = user.get("recovery_code_expires")
    now = _now_utc()

    if not code_hash or not expires or (expires < now):
        return jsonify({"verified": False, "message": "Code expired or not found"}), 400

    if _hash_token(code) != code_hash:
        return jsonify({"verified": False, "message": "Invalid code"}), 400

    verified_at = now

    filter_primary = {"_id": user.get("_id")}
    update_spec = {
        "$set": {
            "recovery_email": pending_email,
            "recovery_email_verified_at": verified_at
        },
        "$unset": {
            "recovery_email_pending": "",
            "recovery_code_hash": "",
            "recovery_code_expires": "",
            "recovery_code_sent_at": ""
        }
    }

    res = users.update_one(filter_primary, update_spec)
    print("[DEBUG] verify_recovery_code update primary -> matched:", getattr(res, "matched_count", None), "modified:", getattr(res, "modified_count", None))

    if getattr(res, "matched_count", 0) == 0:
        try:
            fallback_id = ObjectId(str(user.get("_id")))
            res2 = users.update_one({"_id": fallback_id}, update_spec)
            print("[DEBUG] verify_recovery_code update fallback -> matched:", getattr(res2, "matched_count", None), "modified:", getattr(res2, "modified_count", None))
            res = res2
        except Exception as e:
            print("[DEBUG] verify_recovery_code fallback failed:", e)

    fresh = users.find_one({"_id": user.get("_id")})
    print("[DEBUG] verify_recovery_code fresh doc recovery_email:", fresh.get("recovery_email") if fresh else None, "verified_at:", (fresh.get("recovery_email_verified_at") if fresh else None))

    account_email = user.get("email")
    try:
        if account_email:
            subject = "Recovery email added to your Balance Bloom account"
            body = f"""Hello {user.get('display_name') or ''},

            The email address {pending_email} was just verified and added to your Balance Bloom account as your recovery email.

            If you did not perform this action, please review your account security immediately and change your password.

            Regards,
            Balance Bloom Team
            """
            send_real_email(to_email=account_email, subject=subject, body=body)
    except Exception:
        print("[WARNING] failed to send recovery notification email")

    if getattr(res, "matched_count", 0) > 0:
        return jsonify({"verified": True})
    else:
        return jsonify({"verified": False, "message": "DB update failed"}), 500


@app.post("/account/save-recovery")
def account_save_recovery():
    """Final 'Save' action on the recovery form. Server will only accept a recovery email
    if it has been verified (recovery_email & recovery_email_verified_at exist on the user doc).
    """
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))

    if not check_csrf():
        abort(400)

    email = (request.form.get("recovery_email") or "").strip().lower()
    if not email:
        flash("Please enter a recovery email.", "error")
        return redirect(url_for("account"))

    user = get_user_by_id(uid)
    if not user:
        flash("User not found.", "error")
        return redirect(url_for("account"))

    if (user.get("email") or "").strip().lower() == email:
        flash("Recovery email can't match your account email.", "error")
        return redirect(url_for("account"))

    verified_at = user.get("recovery_email_verified_at")
    verified_email = (user.get("recovery_email") or "").strip().lower()

    if not verified_at or verified_email != email:
        flash("That recovery email is not verified. Please verify it first.", "error")
        return redirect(url_for("account"))

    users.update_one({"_id": user["_id"]}, {"$set": {
        "recovery_email": email,
        "recovery_email_verified_at": verified_at
    }})
    flash("Recovery email saved.", "success")
    return redirect(url_for("account"))

def get_user_by_recovery_email(email):
    if not email:
        return None
    
    return users.find_one({
        "recovery_email": email.lower().strip(),
        "recovery_email_verified_at": {"$exists": True, "$ne": None},
        "deactivated": {"$ne": True}
    })

@app.post("/auth/recover-email")
def recover_email_start():
    data = request.get_json(silent=True) or request.form or {}
    recovery_email = (data.get("email") or "").lower().strip()

    if not recovery_email:
        return jsonify({"error": "missing email"}), 400

    user = get_user_by_recovery_email(recovery_email)

    if user:
        account_email = user.get("email")
        display_name = user.get("display_name") or "Bloomer"

        if account_email:
            body = f"""Hello {display_name},

You requested the email address associated with account: [{display_name}].

The email for this account is: {account_email}

If you did not request this, please consider changing your account email address and password as your account may be compromised.

If this is a mistake, you can safely ignore this email.

Regards,
Balance Bloom Team
"""
            send_real_email(
                to_email=recovery_email,
                subject="Balance Bloom Account Email Recovery",
                body=body
            )
            print(f"[RECOVER] Sent account email reminder to {recovery_email}")

    return jsonify({"ok": True})

"""

@app.route("/contact", methods=["GET", "POST"])
def contact():
    form = ContactForm()
    success = False

    if form.validate_on_submit():
        #Processing the form data here (ex: send email?)
        success = True

    return render_template("contact.html", form=form, success=success)
"""

#SETTINGS
@app.route("/settings", methods=['GET', 'POST'])
def settings():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))

    user = get_user_by_id(uid)

    user_period = get_user_by_id_p(uid)

    if request.method == "POST":
        # Get form data
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip()
        new_email = request.form.get("new_email", "")
        confirm_email = request.form.get("confirm_email", "")
        current_password = request.form.get("current_password", "")
        new_password = request.form.get("new_password", "")
        confirm_password = request.form.get("confirm_password", "")
        notifications = bool(request.form.get("notifications"))
        period_tracking = bool(request.form.get("period"))
        
        cycle_length = int(request.form.get("cycle_length"))
        period_length = int(request.form.get("period_length"))

        updates = {}
        period_var = {}

        # Update username and email
        if username:
            updates["display_name"] = username
        if email and email != user["email"]:
            if get_user_by_email(email):
                flash("Email already in use.", "error")
                return redirect(url_for("settings"))
            updates["email"] = email

        # Update Email if new one is sent
        if email and new_email and confirm_email:
            if new_email != confirm_email:
                flash("New emails do not match.", "error")
                return redirect(url_for("settings"))
            updates["email"] = new_email

        # Update password
        if current_password and new_password and confirm_password:
            if not check_password_hash(user["password_hash"], current_password):
                flash("Current password is incorrect.", "error")
                return redirect(url_for("settings"))
            if new_password != confirm_password:
                flash("New passwords do not match.", "error")
                return redirect(url_for("settings"))
            updates["password_hash"] = generate_password_hash(new_password)

        # Update preferences
        updates["notifications_enabled"] = notifications
        updates["track_period_data"] = period_tracking

        # Update period related info
        period_var["cycle_length"] = cycle_length
        period_var["period_length"] = period_length

        if period_var:
            cycle_entries.update_one(
                {"user_id": uid}, {"$set": period_var},
                upsert=True     # if no entry already exists, create one
            )

        if updates:
            users.update_one({"_id": uid}, {"$set": updates})
            flash("Settings updated successfully.", "success")
        else:
            flash("No changes submitted.", "info")

        return redirect(url_for("settings")) # added so that the page refreshes with latest change after POST

    return render_template("settings.html", user_period=user_period)

#CYCLE TRACKER
@app.route("/cycle", methods=["GET"])
def cycle():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    # render page only; do not read stored entries (write-only for now)
    return render_template("cycle_tracker_page.html")

@app.route("/cycle_entry", methods=["PUT"])
def cycle_entry():
    uid = current_user_id()
    if not uid:
        return jsonify({"error": "auth required"}), 401

    data = request.get_json(silent=True) or {}

    # Accept ISO strings for dates, or Y-M-D; parse to datetime where present
    def parse_date(s):
        if not s:
            return None
        try:
            return datetime.fromisoformat(s)
        except Exception:
            try:
                return datetime.strptime(s, "%Y-%m-%d")
            except Exception:
                return None

    doc = {
        "user_id": uid,
        "start_dates": data.get("start_dates", []),
        "end_dates": data.get("end_dates", []),
        "period_length": int(data.get("period_length")) if data.get("period_length") else None,
        "cycle_length": int(data.get("cycle_length")) if data.get("cycle_length") else None,
        "marked_dates": data.get("marked_dates", []),
        "client_ts": data.get("client_ts"),
        "server_ts": datetime.now(timezone.utc)
    }

    try:
        user_id = doc.get("user_id")

        cycle_entries.update_one(   # updates one entry instead of creating multiple
            {"user_id": user_id},
            {
                "$addToSet": {  # adds values to array, ignoring duplicate values
                    "start_dates": {"$each": data.get("start_dates", [])},
                    "end_dates": {"$each": data.get("end_dates", [])},
                    "marked_dates": {"$each": data.get("marked_dates", [])}
                },
                "$set": { # updates single elements
                    "period_length": int(data.get("period_length")) if data.get("period_length") else None,
                    "cycle_length": int(data.get("cycle_length")) if data.get("cycle_length") else None,
                    "client_ts": data.get("client_ts"),
                    "server_ts": datetime.now(timezone.utc)
                }
            },
            upsert=True     # if no entry already exists, create one
        )
        return jsonify({"ok": True}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/cycle_delete", methods=["POST"]) # still working on
def cycle_delete():
    uid = current_user_id()
    if not uid:
        return jsonify({"error": "auth required"}), 401

    data = request.get_json(silent=True) or {}

    # Accept ISO strings for dates, or Y-M-D; parse to datetime where present
    def parse_date(s):
        if not s:
            return None
        try:
            return datetime.fromisoformat(s)
        except Exception:
            try:
                return datetime.strptime(s, "%Y-%m-%d")
            except Exception:
                return None

    doc = {
        "user_id": uid,
        "start_dates": data.get("start_dates", []),
        "end_dates": data.get("end_dates", []),
        "period_length": int(data.get("period_length")) if data.get("period_length") else None,
        "cycle_length": int(data.get("cycle_length")) if data.get("cycle_length") else None,
        "marked_dates": data.get("marked_dates", []),
        "client_ts": data.get("client_ts"),
        "server_ts": datetime.now(timezone.utc)
    }

    try:
        user_id = doc.get("user_id")
        dates = data.get("marked_dates", [])

        cycle_entries.update_one(   # updates one entry instead of creating multiple
            {"user_id": user_id},
            {
                "$pull": {  # deletes values to array
                    "start_dates": data.get("start_dates", []),
                    "end_dates": data.get("end_dates", []),
                    #"marked_dates": {"$in": data.get("marked_dates", [])} # takes multiple values in data
                },
                "$set": { # updates single elements
                    "marked_dates": dates, # takes multiple values in data
                    "period_length": int(data.get("period_length")) if data.get("period_length") else None,
                    "cycle_length": int(data.get("cycle_length")) if data.get("cycle_length") else None,
                    "client_ts": data.get("client_ts"),
                    "server_ts": datetime.now(timezone.utc)
                }
            },
            upsert=False     # if no entry already exists, don't create one
        )
        return jsonify({"ok": True}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/get_cycle", methods=["GET"])
def get_cycle():
    uid = current_user_id()
    doc = cycle_entries.find_one({"user_id": ObjectId(uid)}, {"_id": 0}) # retrieves doc that corresponds to the logged in user
    if doc:
        doc["user_id"] = str(doc["user_id"])
        return jsonify(doc), 200
    else:
        return jsonify({"error": "No data found"}), 404

#connection to the Journal database
database = client["Mood_Journal"]
collection = database["Journal_entry"]

mood_to_file = {
    "great": "emotion1.png",
    "alright": "emotion2.png",
    "ok": "emotion3.png",
    "not_great": "emotion4.png",
    "bad": "emotion5.png"
}

# function for checking if there is a journal entry already for the day
# creates a query from the start of today to the start of tomorrow
def checking_today(user_id):
    """
    Return a MongoDB filter that matches documents created today for the given user_id.
    `user_id` may be an ObjectId or a 24-hex string; it will be converted when possible.
    """
    # normalize user_id to ObjectId when appropriate
    if ObjectId.is_valid(user_id):
        try:
            user_filter_id = ObjectId(user_id)
        except Exception:
            user_filter_id = user_id
    else:
        user_filter_id = user_id

    today = datetime.now(timezone.utc).date()
    start_of_today = datetime.combine(today, time.min, tzinfo=timezone.utc)
    start_of_tomorrow = start_of_today + timedelta(days=1)

    query = {
        "user_id": user_filter_id,
        "created_at": {
            "$gte": start_of_today,
            "$lt": start_of_tomorrow
        }
    }
    return query

#MOOD JOURNAL
@app.route("/journal" , methods=["GET", "POST"])
def journal():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))

    results = collection.find_one(checking_today(uid))

    if results is not None:
        current_mood = results.get("mood", "") or ""
        mood_filename = mood_to_file.get(current_mood, "emotionDefault.png")
        current_created_at = results.get("last_edit")
        
        return render_template(
            "journal_entries.html",
            current_title=results.get("title"),
            current_created_at= current_created_at.isoformat() if current_created_at else "",
            current_content=results.get("content"),
            current_mood=current_mood,
            mood_filename=mood_filename
        )

    # no entry for today
    return render_template(
        "journal_entries.html",
        current_title="No Entry for today",
        current_created_at= datetime.now(timezone.utc).isoformat(),
        current_content="",
        current_mood="",
        mood_filename="emotionDefault.png"
    )


#NEW ENTRY FOR MOOD JOURNAL PAGE
@app.route("/journal/new-entry" , methods=["GET", "POST"])
def create_new_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    
    existing_entry = collection.find_one(checking_today(uid))
    if existing_entry is not None:
        flash("Entry for today already exists. You can't create another.")
        return redirect(url_for("journal"))
    
    # collects info for entry 
    if request.method == 'POST':
        action = request.form.get("action")
        if action == "cancel":
            # If cancel was clicked, do not update, just redirect
            return redirect(url_for("journal"))
        title = request.form.get("title", "").strip()
        content = request.form.get("content", "").strip()
        mood = request.form.get("mood", "").strip()
        entry = {
            "user_id": uid,
            "title": title,
            "content": content,
            "created_at": datetime.now(timezone.utc),
            "last_edit": datetime.now(timezone.utc),
            #MOOD DATA
            "mood": mood,
        }
        # creates new entry
        collection.insert_one(entry)
        flash("New entry created.")
        return redirect(url_for("journal"))
    return render_template("journal_add_entry.html", show_button=False)


# EDIT ENTRY FOR MOOD JOURNAL
@app.route("/journal/edit-entry" , methods=["GET", "POST"])
def edit_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    
    checking_for_entry = collection.find_one(checking_today(uid))
    if checking_for_entry is None:
        flash("No entry exists. Please create one first.")
        return redirect(url_for("journal"))
    
    if request.method == 'POST':
        action = request.form.get("action")
        if action == "cancel":
            # If cancel was clicked, do not update, just redirect
            return redirect(url_for("journal"))
        title = request.form.get("title", "").strip()
        content = request.form.get("content", "").strip()
        mood = request.form.get("mood", "").strip()
        
        updating_entry = {
            "title": title,
            "content": content,
            "last_edit": datetime.now(timezone.utc),
            "mood": mood,
        }
        collection.find_one_and_update(checking_today(uid),{'$set': updating_entry })
        return redirect(url_for("journal"))
    return render_template("journal_add_entry.html",
        entry_title = (checking_for_entry.get("title")),
        entry_content = (checking_for_entry.get("content")),
        entry_mood=checking_for_entry.get("mood", ""), 
        show_button=True)

# DELETE ENTRY
@app.route('/journal/delete', methods=['POST'])
def delete_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("login"))
    
    entry = collection.find_one(checking_today(uid))
    if entry is None:
        flash("No entry found to delete.")
        return redirect(url_for("journal"))

    collection.delete_one({'_id': entry['_id']})
    flash("Entry deleted successfully.")
    return redirect(url_for("journal"))

# Serve React static files under /recipe/static
@app.route("/recipe/static/<path:path>")
def react_static(path):
    return send_from_directory(f"{REACT_BUILD_DIR}/static", path)

# Serve manifest, favicon, logo -- note from Olivia: "Do we really need these three routes??"
@app.route("/manifest.json")
def manifest():
    return send_from_directory(REACT_BUILD_DIR, "manifest.json")

@app.route("/favicon.ico")
def favicon():
    return send_from_directory(REACT_BUILD_DIR, "favicon.ico")

@app.route("/logo192.png")
def logo192():
    return send_from_directory(REACT_BUILD_DIR, "logo192.png")

# Catch-all React SPA route
@app.route("/recipe", defaults={"path": ""})
@app.route("/recipe/<path:path>")
def serve_react(path):
    return send_from_directory(REACT_BUILD_DIR, "index.html")



@app.route("/api/recipes", methods=["GET"])
def api_recipes():
    diet = request.args.get("diet", "")
    time = request.args.get("maxReadyTime", "")

    api_key = os.environ.get("SPOONACULAR_KEY")
    if not api_key:
        return jsonify({"error": "Missing API key"}), 500

    url = f"https://api.spoonacular.com/recipes/complexSearch?number=6&addRecipeInformation=true&addRecipeNutrition=true&apiKey={api_key}"
    if diet:
        url += f"&diet={diet}"
    if time:
        url += f"&maxReadyTime={time}"

    try:
        r = requests.get(url)
        r.raise_for_status()
        data = r.json()
        return jsonify(data.get("results", []))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -----------------------------
# Serve React App
# -----------------------------

# ---------------------- Run App ----------------------
#FAQ
@app.route("/faq")
def faq():
    return render_template("faq.html")


if __name__ == "__main__":
    app.run(debug=True)
