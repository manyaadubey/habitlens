from datetime import datetime
from app.extensions import db

class Recommendation(db.Model):
    __tablename__ = "recommendations"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    habit_id = db.Column(db.Integer, db.ForeignKey("habits.id", ondelete="CASCADE"), nullable=True, index=True)
    title = db.Column(db.String(200), nullable=False)
    explanation = db.Column(db.Text, nullable=False)
    suggested_action = db.Column(db.Text, nullable=False)
    identified_pattern = db.Column(db.String(255), default="")
    confidence_score = db.Column(db.Float, default=0.75) # 0.0 to 1.0
    evidence_summary = db.Column(db.Text, default="")
    status = db.Column(db.String(30), default="active") # active, completed, dismissed, helpful
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "habit_id": self.habit_id,
            "habit_name": self.habit.name if self.habit else "Overall Habits",
            "title": self.title,
            "explanation": self.explanation,
            "suggested_action": self.suggested_action,
            "identified_pattern": self.identified_pattern,
            "confidence_score": self.confidence_score,
            "evidence_summary": self.evidence_summary,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
