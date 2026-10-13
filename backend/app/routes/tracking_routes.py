from datetime import datetime, date
from flask import Blueprint, request, g
from app.extensions import db
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response
from app.utils.validators import VALID_STATUSES

tracking_bp = Blueprint("tracking", __name__, url_prefix="/api")

@tracking_bp.route("/habits/<int:habit_id>/logs", methods=["GET"])
@jwt_required
def get_habit_logs(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    logs = HabitLog.query.filter_by(habit_id=habit_id, user_id=g.current_user.id).order_by(HabitLog.log_date.desc()).all()
    return success_response(data=[l.to_dict() for l in logs])

@tracking_bp.route("/today", methods=["GET"])
@jwt_required
def get_today_habits():
    today = date.today()
    day_name = today.strftime("%a") # e.g. "Mon"
    is_weekend = today.weekday() >= 5

    active_habits = Habit.query.filter_by(user_id=g.current_user.id, is_active=True).all()
    today_items = []

    for habit in active_habits:
        target_days = habit.get_target_days()
        is_scheduled = True

        if habit.frequency == "weekdays" and is_weekend:
            is_scheduled = False
        elif habit.frequency == "weekends" and not is_weekend:
            is_scheduled = False
        elif habit.frequency == "custom" and target_days:
            is_scheduled = day_name in target_days

        log = HabitLog.query.filter_by(habit_id=habit.id, user_id=g.current_user.id, log_date=today).first()

        item = {
            "habit": habit.to_dict(),
            "is_scheduled_today": is_scheduled,
            "logged_today": log is not None,
            "today_status": log.status if log else None,
            "today_log": log.to_dict() if log else None,
        }
        today_items.append(item)

    return success_response(data={"date": today.isoformat(), "habits": today_items})

@tracking_bp.route("/habits/<int:habit_id>/logs", methods=["POST"])
@jwt_required
def log_habit(habit_id):
    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    data = request.get_json() or {}
    status = data.get("status")
    if status not in VALID_STATUSES:
        return error_response(f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}", 400)

    log_date_str = data.get("log_date")
    log_date = date.today()
    if log_date_str:
        try:
            log_date = datetime.strptime(log_date_str, "%Y-%m-%d").date()
        except ValueError:
            return error_response("Invalid date format. Expected YYYY-MM-DD", 400)

    actual_duration = data.get("actual_duration")
    if actual_duration is not None:
        try:
            actual_duration = max(0, int(actual_duration))
        except (ValueError, TypeError):
            actual_duration = None

    notes = data.get("notes", "").strip()

    # Check for existing log on this date (Idempotent update preventing accidental duplicate entries)
    existing_log = HabitLog.query.filter_by(
        user_id=g.current_user.id,
        habit_id=habit.id,
        log_date=log_date
    ).first()

    if existing_log:
        existing_log.status = status
        existing_log.actual_duration = actual_duration
        existing_log.notes = notes
        log = existing_log
        msg = "Daily habit record updated successfully"
    else:
        log = HabitLog(
            user_id=g.current_user.id,
            habit_id=habit.id,
            log_date=log_date,
            status=status,
            actual_duration=actual_duration,
            notes=notes
        )
        db.session.add(log)
        msg = "Daily habit record created successfully"

    db.session.flush()

    # If status is failed or partially_completed and failure details provided in the payload
    failure_details = data.get("failure_details")
    if status in ["failed", "partially_completed"] and failure_details:
        reason = failure_details.get("reason", "Other")
        existing_fail = FailureLog.query.filter_by(habit_log_id=log.id).first()
        if existing_fail:
            existing_fail.reason = reason
            existing_fail.sleep_duration = failure_details.get("sleep_duration")
            existing_fail.mood_rating = failure_details.get("mood_rating")
            existing_fail.energy_rating = failure_details.get("energy_rating")
            existing_fail.workload_rating = failure_details.get("workload_rating")
            existing_fail.time_of_day = failure_details.get("time_of_day")
            existing_fail.screen_time = failure_details.get("screen_time")
            existing_fail.notes = failure_details.get("notes", "")
        else:
            fail_log = FailureLog(
                user_id=g.current_user.id,
                habit_id=habit.id,
                habit_log_id=log.id,
                reason=reason,
                sleep_duration=failure_details.get("sleep_duration"),
                mood_rating=failure_details.get("mood_rating"),
                energy_rating=failure_details.get("energy_rating"),
                workload_rating=failure_details.get("workload_rating"),
                time_of_day=failure_details.get("time_of_day"),
                screen_time=failure_details.get("screen_time"),
                notes=failure_details.get("notes", ""),
            )
            db.session.add(fail_log)
    elif status == "completed":
        # If user changed from failed to completed, remove obsolete failure log
        FailureLog.query.filter_by(habit_log_id=log.id).delete()

    db.session.commit()
    return success_response(data=log.to_dict(), message=msg)

@tracking_bp.route("/logs/<int:log_id>", methods=["PUT"])
@jwt_required
def update_log(log_id):
    log = HabitLog.query.filter_by(id=log_id, user_id=g.current_user.id).first()
    if not log:
        return error_response("Log record not found", 404)

    data = request.get_json() or {}
    if "status" in data:
        if data["status"] not in VALID_STATUSES:
            return error_response("Invalid status value", 400)
        log.status = data["status"]

    if "actual_duration" in data:
        try:
            log.actual_duration = max(0, int(data["actual_duration"]))
        except (ValueError, TypeError):
            pass

    if "notes" in data:
        log.notes = data["notes"].strip()

    db.session.commit()
    return success_response(data=log.to_dict(), message="Record updated successfully")

@tracking_bp.route("/logs/<int:log_id>", methods=["DELETE"])
@jwt_required
def delete_log(log_id):
    log = HabitLog.query.filter_by(id=log_id, user_id=g.current_user.id).first()
    if not log:
        return error_response("Log record not found", 404)

    db.session.delete(log)
    db.session.commit()
    return success_response(message="Log record deleted successfully")
