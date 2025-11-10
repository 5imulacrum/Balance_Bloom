from flask import Blueprint, render_template, request, redirect, url_for, flash, session, jsonify
from bson.objectid import ObjectId
from datetime import datetime, timezone
from ..extensions import get_db
from ..utils import (get_csrf_token, _make_reset_token, _hash_token, _now_utc,
                     send_real_email, humanize, current_user_id)
from werkzeug.security import generate_password_hash, check_password_hash

auth_bp = Blueprint("auth", __name__, url_prefix="")

def users():
    return get_db()["users"]

@auth_bp.route("/sign-up", methods=["GET","POST"])
def signup():
    if request.method == "POST":
        first_name = request.form.get("first_name","").strip()
        middle_initial = request.form.get("middle_initial","").strip()
        last_name = request.form.get("last_name","").strip()
        dob = request.form.get("dob","").strip()
        email = request.form.get("email","").lower().strip()
        password = request.form.get("password","")
        if not (first_name and last_name and dob and email and password):
            flash("Please fill all required fields.", "error")
            return redirect(url_for("auth.signup"))
        if users().find_one({"email": email}):
            flash("An account with that email already exists.", "error")
            return redirect(url_for("auth.signup"))
        doc = {
            "first_name": first_name,
            "middle_initial": middle_initial,
            "last_name": last_name,
            "dob": dob,
            "email": email,
            "password_hash": generate_password_hash(password),
            "display_name": first_name,
            "bio": "",
            "avatar_url": None,
            "created_at": datetime.now(timezone.utc),
            "last_login_at": datetime.now(timezone.utc),
            "deactivated": False,
        }
        res = users().insert_one(doc)
        session["user_id"] = str(res.inserted_id)
        flash("Welcome to Balance Bloom!", "success")
        return redirect(url_for("main.home"))
    return render_template("sign-up.html")

@auth_bp.route("/login", methods=["GET","POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email","").lower().strip()
        password = request.form.get("password","")

        if not email or not password:
            flash("Please provide both email and password.", "error")
            return redirect(url_for("auth.login"))
        
        user = users().find_one({"email": email, "deactivated": {"$ne": True}})
        if not user:
            flash("No account found for that email.", "error")
            return redirect(url_for("auth.login"))
        
        #Ensure password hash exists
        pwd_hash = user.get("password_hash")
        if not pwd_hash:
            flash("Account has no password set. Contact support.", "error")
            return redirect(url_for("auth.login"))
        
        #Verify password
        if not check_password_hash(pwd_hash, password):
            flash("Invalid email or password.", "error")
            return redirect(url_for("auth.login"))
        
        #Successful login
        session["user_id"] = str(user["_id"])
        users().update_one({"_id": user["_id"]}, {"$set": {"last_login_at": datetime.now(timezone.utc)}})
        flash("Logged in.", "success")
        return redirect(url_for("main.home"))
    return render_template("login.html")