from datetime import datetime
from app.extensions import db

class FailureLog(db.Model):
    __tablename__ = "failure_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    habit_id = db.Column(db.Integer, db.ForeignKey("habits.id", ondelete="CASCADE"), nullable=False, index=True)
    habit_log_id = db.Column(db.Integer, db.ForeignKey("habit_logs.id", ondelete="CASCADE"), nullable=True, index=True)
    
    # Primary Failure Reason
    # Reasons: Lack of time, Tiredness, Distraction, Low motivation, Forgetfulness, Stress, Habit was too difficult, Unexpected event, Poor planning, Other
    reason = db.Column(db.String(100), nullable=False)
    
    # Optional Contextual Data (Section 4.H)
    sleep_duration = db.Column(db.Float, nullable=True) # Hours, e.g., 6.5
    mood_rating = db.Column(db.Integer, nullable=True) # 1 - 10
    energy_rating = db.Column(db.Integer, nullable=True) # 1 - 10
    workload_rating = db.Column(db.Integer, nullable=True) # 1 - 10
    time_of_day = db.Column(db.String(30), nullable=True) # morning, afternoon, evening, night
    screen_time = db.Column(db.Float, nullable=True) # Hours
    notes = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "habit_id": self.habit_id,
            "habit_name": self.habit.name if self.habit else None,
            "habit_log_id": self.habit_log_id,
            "reason": self.reason,
            "sleep_duration": self.sleep_duration,
            "mood_rating": self.mood_rating,
            "energy_rating": self.energy_rating,
            "workload_rating": self.workload_rating,
            "time_of_day": self.time_of_day,
            "screen_time": self.screen_time,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
