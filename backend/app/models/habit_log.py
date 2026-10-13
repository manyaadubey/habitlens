from datetime import datetime, date
from app.extensions import db

class HabitLog(db.Model):
    __tablename__ = "habit_logs"
    __table_args__ = (
        db.UniqueConstraint("user_id", "habit_id", "log_date", name="uq_user_habit_date"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    habit_id = db.Column(db.Integer, db.ForeignKey("habits.id", ondelete="CASCADE"), nullable=False, index=True)
    log_date = db.Column(db.Date, nullable=False, default=date.today, index=True)
    status = db.Column(db.String(30), nullable=False) # completed, partially_completed, failed, skipped
    actual_duration = db.Column(db.Integer, nullable=True) # minutes
    notes = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship to FailureLog
    failure_log = db.relationship("FailureLog", backref="habit_log", uselist=False, cascade="all, delete-orphan", lazy="select")

    def to_dict(self):
        data = {
            "id": self.id,
            "user_id": self.user_id,
            "habit_id": self.habit_id,
            "habit_name": self.habit.name if self.habit else None,
            "habit_category": self.habit.category if self.habit else None,
            "log_date": self.log_date.isoformat() if self.log_date else None,
            "status": self.status,
            "actual_duration": self.actual_duration,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if self.failure_log:
            data["failure_details"] = self.failure_log.to_dict()
        else:
            data["failure_details"] = None
        return data
