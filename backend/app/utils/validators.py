import re

def validate_email(email: str) -> bool:
    if not email or not isinstance(email, str):
        return False
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    return bool(re.match(pattern, email.strip()))

def validate_password(password: str) -> tuple[bool, str]:
    if not password or len(password) < 6:
        return False, "Password must be at least 6 characters long."
    return True, ""

VALID_CATEGORIES = ["Study", "Fitness", "Health", "Productivity", "Personal Development", "Other"]
VALID_FREQUENCIES = ["daily", "weekdays", "weekends", "custom"]
VALID_STATUSES = ["completed", "partially_completed", "failed", "skipped"]
VALID_TIMES = ["morning", "afternoon", "evening", "night"]
VALID_FAILURE_REASONS = [
    "Lack of time",
    "Tiredness",
    "Distraction",
    "Low motivation",
    "Forgetfulness",
    "Stress",
    "Habit was too difficult",
    "Unexpected event",
    "Poor planning",
    "Other"
]
