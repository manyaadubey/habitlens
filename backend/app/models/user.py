from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    timezone = db.Column(db.String(50), default="UTC")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    habits = db.relationship("Habit", backref="user", cascade="all, delete-orphan", lazy="select")
    habit_logs = db.relationship("HabitLog", backref="user", cascade="all, delete-orphan", lazy="select")
    failure_logs = db.relationship("FailureLog", backref="user", cascade="all, delete-orphan", lazy="select")
    recommendations = db.relationship("Recommendation", backref="user", cascade="all, delete-orphan", lazy="select")
    settings = db.relationship("UserSettings", backref="user", uselist=False, cascade="all, delete-orphan", lazy="select")

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "timezone": self.timezone,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
