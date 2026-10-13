import json
from datetime import datetime, date
from app.extensions import db

class Habit(db.Model):
    __tablename__ = "habits"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, default="")
    category = db.Column(db.String(50), nullable=False, default="Other")
    frequency = db.Column(db.String(50), nullable=False, default="daily") # daily, weekdays, weekends, custom
    target_days = db.Column(db.String(100), default="[]") # JSON list of days: ["Mon", "Tue", ...]
    target_duration = db.Column(db.Integer, nullable=False, default=30) # in minutes
    preferred_time = db.Column(db.String(30), nullable=False, default="morning") # morning, afternoon, evening, night
    start_date = db.Column(db.Date, nullable=False, default=date.today)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    is_demo = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    logs = db.relationship("HabitLog", backref="habit", cascade="all, delete-orphan", lazy="select")
    failure_logs = db.relationship("FailureLog", backref="habit", cascade="all, delete-orphan", lazy="select")
    recommendations = db.relationship("Recommendation", backref="habit", cascade="all, delete-orphan", lazy="select")

    def get_target_days(self):
        try:
            return json.loads(self.target_days) if self.target_days else []
        except Exception:
            return []

    def set_target_days(self, days_list):
        if isinstance(days_list, list):
            self.target_days = json.dumps(days_list)
        else:
            self.target_days = "[]"

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.name,
            "description": self.description,
            "category": self.category,
            "frequency": self.frequency,
            "target_days": self.get_target_days(),
            "target_duration": self.target_duration,
            "preferred_time": self.preferred_time,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "is_active": self.is_active,
            "is_demo": self.is_demo,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
