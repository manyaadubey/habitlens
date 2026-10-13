import json
from datetime import datetime
from app.extensions import db

class UserSettings(db.Model):
    __tablename__ = "user_settings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    theme = db.Column(db.String(20), default="light") # light, dark, system
    timezone = db.Column(db.String(50), default="UTC")
    notification_preferences = db.Column(db.Text, default='{"email": false, "daily_reminder": true, "weekly_digest": true}')
    preferred_name = db.Column(db.String(100), default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def get_notification_preferences(self):
        try:
            return json.loads(self.notification_preferences) if self.notification_preferences else {}
        except Exception:
            return {}

    def set_notification_preferences(self, prefs_dict):
        if isinstance(prefs_dict, dict):
            self.notification_preferences = json.dumps(prefs_dict)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "theme": self.theme,
            "timezone": self.timezone,
            "preferred_name": self.preferred_name or (self.user.name if self.user else ""),
            "notification_preferences": self.get_notification_preferences(),
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
