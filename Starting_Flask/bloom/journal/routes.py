from flask import Blueprint, render_template, request, redirect, url_for, flash
from datetime import datetime, timezone, time, timedelta
from ..utils import current_user_id
from ..extensions import get_db
from bson.objectid import ObjectId

journal_bp = Blueprint("journal", __name__, url_prefix="")

def collection():
    return get_db()["Journal_entry"]

mood_to_file = {
    "great": "emotion1.png",
    "alright": "emotion2.png",
    "ok": "emotion3.png",
    "not_great": "emotion4.png",
    "bad": "emotion5.png"
}

def checking_today(user_id):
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
    return {"user_id": user_filter_id, 
            "created_at": {"$gte": start_of_today, "$lt": start_of_tomorrow}}

@journal_bp.route("/journal", methods=["GET","POST"])
def journal():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    
    results = collection().find_one(checking_today(uid))
    if results is not None:
        current_mood = results.get("mood","")
        mood_filename = mood_to_file.get(current_mood, "emotionDefault.png")
        current_created_at = results.get("last_edit")
        return render_template("journal_entries.html",
                               current_title=results.get("title"),
                               current_created_at=current_created_at.isoformat() if current_created_at else "",
                               current_content=results.get("content"),
                               current_mood=current_mood,
                               mood_filename=mood_filename)
    
    return render_template("journal_entries.html",
                           current_title="No Entry for today",
                           current_created_at=datetime.now(timezone.utc).isoformat(),
                           current_content="",
                           current_mood="",
                           mood_filename="emotionDefault.png")

@journal_bp.route("/journal/new-entry", methods=["GET","POST"])
def create_new_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    
    existing_entry = collection().find_one(checking_today(uid))
    if existing_entry is not None:
        flash("Entry for today already exists.")
        return redirect(url_for("journal.journal"))
    
    if request.method == "POST":
        action = request.form.get("action")
        if action == "cancel":
            return redirect(url_for("journal.journal"))
        
        title = request.form.get("title","").strip()
        content = request.form.get("content","").strip()
        mood = request.form.get("mood","").strip()
        entry = {"user_id": uid, 
                 "title": title, 
                 "content": content, 
                 "created_at": datetime.now(timezone.utc), 
                 "last_edit": datetime.now(timezone.utc), 
                 "mood": mood}
        collection().insert_one(entry)
        flash("New entry created.")
        return redirect(url_for("journal.journal"))
    
    return render_template("journal_add_entry.html", show_button=False)

@journal_bp.route("/journal/edit-entry", methods=["GET","POST"])
def edit_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    
    checking_for_entry = collection().find_one(checking_today(uid))
    if checking_for_entry is None:
        flash("No entry exists. Please create one first.")
        return redirect(url_for("journal.journal"))
    
    if request.method == "POST":
        action = request.form.get("action")
        if action == "cancel":
            return redirect(url_for("journal.journal"))
        
        title = request.form.get("title","").strip()
        content = request.form.get("content","").strip()
        mood = request.form.get("mood","").strip()
        updating_entry = {"title": title, 
                          "content": content, 
                          "last_edit": datetime.now(timezone.utc), 
                          "mood": mood}
        collection().find_one_and_update(checking_today(uid), {'$set': updating_entry})
        return redirect(url_for("journal.journal"))
    
    return render_template("journal_add_entry.html",
                           entry_title=(checking_for_entry.get("title")),
                           entry_content=(checking_for_entry.get("content")),
                           entry_mood=checking_for_entry.get("mood",""),
                           show_button=True)

@journal_bp.route("/journal/delete", methods=["POST"])
def delete_entry():
    uid = current_user_id()
    if not uid:
        flash("Please log in first.", "error")
        return redirect(url_for("auth.login"))
    
    entry = collection().find_one(checking_today(uid))
    if entry is None:
        flash("No entry found to delete.")
        return redirect(url_for("journal.journal"))
    
    collection().delete_one({'_id': entry['_id']})
    flash("Entry deleted successfully.")
    return redirect(url_for("journal.journal"))