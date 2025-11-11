from datetime import datetime, timezone
from .db_helpers import JournalDB

mood_to_file = {
    "great": "emotion1.png",
    "alright": "emotion2.png",
    "ok": "emotion3.png",
    "not_great": "emotion4.png",
    "bad": "emotion5.png"
}
class JournalLogic:
    def __init__(self, db: JournalDB):
        self.db = db
    
    def format_entry(self,entry):
        if not entry:
            return None
        mood_file = mood_to_file.get(entry.get("mood"), "emotionDefault.png")
        return{
            "title": entry.get("title"),
            "content": entry.get("content"),
            "mood": entry.get("mood"),
            "mood_filename": mood_file,
            "created_at": entry.get("created_at").isoformat() if entry.get("created_at") else "",
            "last_edit": entry.get("last_edit").isoformat() if entry.get("last_edit") else ""
        }

    def get_daily_entry(self,user_id):
        entry = self.db.get_daily_entry(user_id)
        return self.format_entry(entry)

    def create_entry(self, user_id, title, content, mood):
        if self.db.get_daily_entry(user_id):
            raise ValueError("Entry for today already exists")
        now = datetime.now(timezone.utc)
        entry = {
            "user_id": user_id,
            "title": title.strip(),
            "content": content.strip(),
            "created_at": now,
            "last_edit": now,
            "mood": mood.strip()
        }
        self.repo.create_entry(entry)
    def update_daily_entry(self, user_id, title, content, mood):
        self.repo.update_today_entry(user_id, {
            "title": title.strip(),
            "content": content.strip(),
            "last_edit": datetime.now(timezone.utc),
            "mood": mood.strip()
        })
    
    def delete_daily_entry(self,user_id):
        self.repo.delete_today_entry(user_id)