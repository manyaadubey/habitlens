from datetime import datetime, date
from flask import Blueprint, request, g
from app.extensions import db
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response
from app.utils.validators import VALID_CATEGORIES, VALID_FREQUENCIES, VALID_TIMES

habit_bp = Blueprint("habits", __name__, url_prefix="/api/habits")

@habit_bp.route("", methods=["GET"])
@jwt_required
def get_habits():
    query = Habit.query.filter_by(user_id=g.current_user.id)

    # Search & filters
    category = request.args.get("category")
    if category and category != "All":
        query = query.filter_by(category=category)

    status_filter = request.args.get("status") # active, paused
    if status_filter == "active":
        query = query.filter_by(is_active=True)
    elif status_filter == "paused":
        query = query.filter_by(is_active=False)

    search = request.args.get("search")
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(Habit.name.ilike(search_term) | Habit.description.ilike(search_term))

    habits = query.order_by(Habit.created_at.desc()).all()
    results = []

    # Include recent 7-day completion rate with habit details
    today = date.today()
    for h in habits:
        h_dict = h.to_dict()
        logs = HabitLog.query.filter_by(habit_id=h.id, user_id=g.current_user.id).all()
        total_logs = len(logs)
        completed_logs = sum(1 for l in logs if l.status == "completed")
        rate = round((completed_logs / total_logs) * 100, 1) if total_logs > 0 else 0
        h_dict["total_logs"] = total_logs
        h_dict["completed_logs"] = completed_logs
        h_dict["completion_rate"] = rate
        results.append(h_dict)

    return success_response(data=results)

@habit_bp.route("", methods=["POST"])
@jwt_required
def create_habit():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return error_response("Habit name is required", 400)

    category = data.get("category", "Other")
    if category not in VALID_CATEGORIES:
        category = "Other"

    frequency = data.get("frequency", "daily")
    if frequency not in VALID_FREQUENCIES:
        frequency = "daily"

    target_duration = data.get("target_duration", 30)
    try:
        target_duration = max(1, int(target_duration))
    except (ValueError, TypeError):
        target_duration = 30

    preferred_time = data.get("preferred_time", "morning")
    if preferred_time not in VALID_TIMES:
        preferred_time = "morning"

    start_date_str = data.get("start_date")
    start_date = date.today()
    if start_date_str:
        try:
            start_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
        except ValueError:
            pass

    habit = Habit(
        user_id=g.current_user.id,
        name=name,
        description=data.get("description", "").strip(),
        category=category,
        frequency=frequency,
        target_duration=target_duration,
        preferred_time=preferred_time,
        start_date=start_date,
        is_active=True,
    )
    habit.set_target_days(data.get("target_days", []))

    db.session.add(habit)
    db.session.commit()

    return success_response(data=habit.to_dict(), message="Habit created successfully", status_code=201)

@habit_bp.route("/<int:habit_id>", methods=["GET"])
@jwt_required
def get_habit_detail(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    logs = HabitLog.query.filter_by(habit_id=habit.id, user_id=g.current_user.id).order_by(HabitLog.log_date.desc()).all()
    logs_data = [l.to_dict() for l in logs]

    total_attempts = len([l for l in logs if l.status in ["completed", "failed", "partially_completed"]])
    completed_count = sum(1 for l in logs if l.status == "completed")
    failed_count = sum(1 for l in logs if l.status == "failed")
    completion_rate = round((completed_count / total_attempts) * 100, 1) if total_attempts > 0 else 0

    habit_dict = habit.to_dict()
    habit_dict["metrics"] = {
        "total_attempts": total_attempts,
        "completed": completed_count,
        "failed": failed_count,
        "completion_rate": completion_rate,
        "recent_logs": logs_data[:14]
    }

    return success_response(data=habit_dict)

@habit_bp.route("/<int:habit_id>", methods=["PUT"])
@jwt_required
def update_habit(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    data = request.get_json() or {}
    if "name" in data:
        name = data.get("name", "").strip()
        if not name:
            return error_response("Habit name cannot be empty", 400)
        habit.name = name

    if "description" in data:
        habit.description = data.get("description", "").strip()

    if "category" in data and data["category"] in VALID_CATEGORIES:
        habit.category = data["category"]

    if "frequency" in data and data["frequency"] in VALID_FREQUENCIES:
        habit.frequency = data["frequency"]

    if "target_days" in data:
        habit.set_target_days(data["target_days"])

    if "target_duration" in data:
        try:
            habit.target_duration = max(1, int(data["target_duration"]))
        except (ValueError, TypeError):
            pass

    if "preferred_time" in data and data["preferred_time"] in VALID_TIMES:
        habit.preferred_time = data["preferred_time"]

    if "is_active" in data:
        habit.is_active = bool(data["is_active"])

    db.session.commit()
    return success_response(data=habit.to_dict(), message="Habit updated successfully")

@habit_bp.route("/<int:habit_id>/toggle", methods=["PATCH"])
@jwt_required
def toggle_habit_status(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    habit.is_active = not habit.is_active
    db.session.commit()
    action = "activated" if habit.is_active else "paused"
    return success_response(data=habit.to_dict(), message=f"Habit {action} successfully")

@habit_bp.route("/<int:habit_id>", methods=["DELETE"])
@jwt_required
def delete_habit(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    db.session.delete(habit)
    db.session.commit()
    return success_response(message="Habit and all associated records deleted successfully")
