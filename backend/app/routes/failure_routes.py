from flask import Blueprint, request, g
from app.extensions import db
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response
from app.utils.validators import VALID_FAILURE_REASONS

failure_bp = Blueprint("failures", __name__, url_prefix="/api/failures")

@failure_bp.route("", methods=["GET"])
@jwt_required
def get_failures():
    query = FailureLog.query.filter_by(user_id=g.current_user.id)

    habit_id = request.args.get("habit_id")
    if habit_id:
        query = query.filter_by(habit_id=int(habit_id))

    reason = request.args.get("reason")
    if reason:
        query = query.filter_by(reason=reason)

    failures = query.order_by(FailureLog.created_at.desc()).all()
    return success_response(data=[f.to_dict() for f in failures])

@failure_bp.route("/<int:failure_id>", methods=["GET"])
@jwt_required
def get_failure_detail(failure_id):
    fail = FailureLog.query.filter_by(id=failure_id, user_id=g.current_user.id).first()
    if not fail:
        return error_response("Failure record not found", 404)
    return success_response(data=fail.to_dict())

@failure_bp.route("", methods=["POST"])
@jwt_required
def create_failure_log():
    data = request.get_json() or {}
    habit_id = data.get("habit_id")
    reason = data.get("reason", "Other")

    if not habit_id:
        return error_response("habit_id is required", 400)

    habit = Habit.query.filter_by(id=habit_id, user_id=g.current_user.id).first()
    if not habit:
        return error_response("Habit not found", 404)

    # Optional habit_log_id
    habit_log_id = data.get("habit_log_id")

    # Optional contextual parameters
    sleep = data.get("sleep_duration")
    mood = data.get("mood_rating")
    energy = data.get("energy_rating")
    workload = data.get("workload_rating")
    time_of_day = data.get("time_of_day") or habit.preferred_time
    screen_time = data.get("screen_time")
    notes = data.get("notes", "").strip()

    try:
        sleep = float(sleep) if sleep is not None and str(sleep).strip() != "" else None
    except (ValueError, TypeError):
        sleep = None

    try:
        mood = int(mood) if mood is not None and str(mood).strip() != "" else None
    except (ValueError, TypeError):
        mood = None

    try:
        energy = int(energy) if energy is not None and str(energy).strip() != "" else None
    except (ValueError, TypeError):
        energy = None

    try:
        workload = int(workload) if workload is not None and str(workload).strip() != "" else None
    except (ValueError, TypeError):
        workload = None

    try:
        screen_time = float(screen_time) if screen_time is not None and str(screen_time).strip() != "" else None
    except (ValueError, TypeError):
        screen_time = None

    fail_log = FailureLog(
        user_id=g.current_user.id,
        habit_id=habit.id,
        habit_log_id=habit_log_id,
        reason=reason,
        sleep_duration=sleep,
        mood_rating=mood,
        energy_rating=energy,
        workload_rating=workload,
        time_of_day=time_of_day,
        screen_time=screen_time,
        notes=notes,
    )

    db.session.add(fail_log)
    db.session.commit()

    return success_response(data=fail_log.to_dict(), message="Failure context recorded successfully", status_code=201)
