from flask import Blueprint, render_template, request, redirect, url_for, flash, session, send_from_directory, abort, current_app
from ..extensions import db
from ..utils import current_user_id, get_csrf_token, check_csrf, humanize, allowed
from werkzeug.utils import secure_filename
from pathlib import Path
import uuid
from werkzeug.security import generate_password_hash, check_password_hash

account_bp = Blueprint("account", __name__, url_prefix="")

users = lambda: db["users"]
cycle_entries = lambda: db["Cycle_Tracker"]["Cycle_entry"]

@account_bp.route("/account", methods=["GET"])
def account():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    user = users().find_one({"_id": uid, "deactivated": {"$ne": True}})
    return render_template("account.html",
                           user=user,
                           member_since=humanize(user.get("created_at")),
                           last_seen=humanize(user.get("last_login_at")),
                           csrf_token=get_csrf_token())

@account_bp.post("/account/profile")
def account_update_profile():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    user = users().find_one({"_id": uid})
    display_name = (request.form.get("display_name") or "").strip()
    bio = (request.form.get("bio") or "").strip()
    if not display_name:
        flash("Display name cannot be empty.", "error")
        return redirect(url_for("account.account"))
    users().update_one({"_id": user["_id"]}, {"$set": {"display_name": display_name, "bio": bio}})
    flash("Profile updated.", "success")
    return redirect(url_for("account.account"))

@account_bp.post("/account/avatar", endpoint="account_update_avatar")
def account_update_avatar():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    if not check_csrf():
        abort(400)
    file = request.files.get("avatar")
    if not file or file.filename == "":
        flash("Please choose an image.", "error")
        return redirect(url_for("account.account"))
    if not allowed(file.filename):
        flash("Unsupported file type.", "error")
        return redirect(url_for("account.account"))
    ext = Path(file.filename).suffix.lower()
    filename = f"{uid}_{uuid.uuid4().hex}{ext}"
    rel_posix = Path("uploads") / "avatars" / secure_filename(filename)
    abs_path = Path(current_app.static_folder) / rel_posix
    abs_path.parent.mkdir(parents=True, exist_ok=True)
    file.save(str(abs_path))
    users().update_one(
        {"_id": uid},
        {"$set": {"avatar_url": url_for("static", filename=rel_posix.as_posix())},
         "$inc": {"avatar_version": 1}}
    )
    flash("Profile image updated!", "success")
    return redirect(url_for("account.account"))

@account_bp.post("/account/logout")
def account_logout():
    session.clear()
    flash("You've been logged out.", "success")
    return redirect(url_for("main.home"))

@account_bp.post("/account/deactivate")
def account_deactivate():
    uid = current_user_id()
    if not uid:
        flash("No account to deactivate.", "error")
        return redirect(url_for("auth.login"))
    users().update_one({"_id": uid}, {"$set": {"deactivated": True}})
    session.clear()
    flash("Account deactivated. We're sorry to see you go.", "success")
    return redirect(url_for("main.home"))