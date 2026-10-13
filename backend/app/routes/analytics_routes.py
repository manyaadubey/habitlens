from datetime import date, timedelta
from flask import Blueprint, request, g
import pandas as pd
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.utils.auth import jwt_required
from app.utils.responses import success_response

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")

@analytics_bp.route("/overview", methods=["GET"])
@jwt_required
def get_analytics_overview():
    user = g.current_user
    timeframe = request.args.get("timeframe", "30d") # 7d, 30d, 90d, all

    today = date.today()
    if timeframe == "7d":
        start_date = today - timedelta(days=7)
    elif timeframe == "30d":
        start_date = today - timedelta(days=30)
    elif timeframe == "90d":
        start_date = today - timedelta(days=90)
    else:
        start_date = date(2000, 1, 1)

    logs = HabitLog.query.filter(
        HabitLog.user_id == user.id,
        HabitLog.log_date >= start_date
    ).order_by(HabitLog.log_date.asc()).all()

    total_logs = len(logs)
    completed_logs = sum(1 for l in logs if l.status == "completed")
    failed_logs = sum(1 for l in logs if l.status == "failed")
    partial_logs = sum(1 for l in logs if l.status == "partially_completed")
    skipped_logs = sum(1 for l in logs if l.status == "skipped")

    valid_attempts = completed_logs + failed_logs + partial_logs
    completion_rate = round((completed_logs / valid_attempts) * 100, 1) if valid_attempts > 0 else 0

    # Total active habits
    total_active_habits = Habit.query.filter_by(user_id=user.id, is_active=True).count()

    return success_response(data={
        "timeframe": timeframe,
        "total_records": total_logs,
        "valid_attempts": valid_attempts,
        "completed": completed_logs,
        "failed": failed_logs,
        "partially_completed": partial_logs,
        "skipped": skipped_logs,
        "completion_rate": completion_rate,
        "total_active_habits": total_active_habits,
        "sufficient_data": total_logs >= 5,
    })

@analytics_bp.route("/trends", methods=["GET"])
@jwt_required
def get_analytics_trends():
    user = g.current_user
    days = int(request.args.get("days", 30))
    today = date.today()
    start_date = today - timedelta(days=days)

    logs = HabitLog.query.filter(
        HabitLog.user_id == user.id,
        HabitLog.log_date >= start_date
    ).order_by(HabitLog.log_date.asc()).all()

    # Aggregate by date
    date_map = {}
    for i in range(days, -1, -1):
        d_str = (today - timedelta(days=i)).isoformat()
        date_map[d_str] = {"completed": 0, "failed": 0, "partial": 0, "total": 0}

    for log in logs:
        d_str = log.log_date.isoformat()
        if d_str in date_map:
            date_map[d_str]["total"] += 1
            if log.status == "completed":
                date_map[d_str]["completed"] += 1
            elif log.status == "failed":
                date_map[d_str]["failed"] += 1
            elif log.status == "partially_completed":
                date_map[d_str]["partial"] += 1

    labels = []
    completed_series = []
    failed_series = []
    rates_series = []

    for d_str, counts in date_map.items():
        labels.append(d_str)
        completed_series.append(counts["completed"])
        failed_series.append(counts["failed"])
        tot = counts["completed"] + counts["failed"] + counts["partial"]
        rate = round((counts["completed"] / tot) * 100, 1) if tot > 0 else 0
        rates_series.append(rate)

    return success_response(data={
        "labels": labels,
        "completed": completed_series,
        "failed": failed_series,
        "rates": rates_series,
        "total_entries": len(logs),
    })

@analytics_bp.route("/failure-reasons", methods=["GET"])
@jwt_required
def get_failure_reasons_analytics():
    user = g.current_user
    failures = FailureLog.query.filter_by(user_id=user.id).all()

    if not failures:
        return success_response(data={"reasons": [], "total_failures": 0})

    reason_counts = {}
    for f in failures:
        reason_counts[f.reason] = reason_counts.get(f.reason, 0) + 1

    sorted_reasons = sorted(reason_counts.items(), key=lambda x: x[1], reverse=True)
    total_f = len(failures)

    items = [
        {"reason": r, "count": c, "percentage": round((c / total_f) * 100, 1)}
        for r, c in sorted_reasons
    ]

    return success_response(data={
        "reasons": items,
        "total_failures": total_f,
        "labels": [i["reason"] for i in items],
        "counts": [i["count"] for i in items],
    })

@analytics_bp.route("/time-patterns", methods=["GET"])
@jwt_required
def get_time_patterns():
    user = g.current_user
    logs = HabitLog.query.filter_by(user_id=user.id).all()

    # Day of week breakdown (Mon..Sun)
    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    day_stats = {d: {"completed": 0, "failed": 0, "total": 0} for d in day_names}

    # Time of day breakdown
    time_names = ["morning", "afternoon", "evening", "night"]
    time_stats = {t: {"completed": 0, "failed": 0, "total": 0} for t in time_names}

    for log in logs:
        d_name = log.log_date.strftime("%A")
        t_name = log.habit.preferred_time if log.habit else "morning"
        if t_name not in time_stats:
            t_name = "morning"

        if d_name in day_stats:
            day_stats[d_name]["total"] += 1
            if log.status == "completed":
                day_stats[d_name]["completed"] += 1
            elif log.status == "failed":
                day_stats[d_name]["failed"] += 1

        if t_name in time_stats:
            time_stats[t_name]["total"] += 1
            if log.status == "completed":
                time_stats[t_name]["completed"] += 1
            elif log.status == "failed":
                time_stats[t_name]["failed"] += 1

    # Formatted for Chart.js
    day_breakdown = []
    for d in day_names:
        tot = day_stats[d]["completed"] + day_stats[d]["failed"]
        rate = round((day_stats[d]["completed"] / tot) * 100, 1) if tot > 0 else 0
        day_breakdown.append({
            "day": d,
            "completed": day_stats[d]["completed"],
            "failed": day_stats[d]["failed"],
            "completion_rate": rate,
            "total": tot,
        })

    time_breakdown = []
    for t in time_names:
        tot = time_stats[t]["completed"] + time_stats[t]["failed"]
        rate = round((time_stats[t]["completed"] / tot) * 100, 1) if tot > 0 else 0
        time_breakdown.append({
            "time_of_day": t.capitalize(),
            "completed": time_stats[t]["completed"],
            "failed": time_stats[t]["failed"],
            "completion_rate": rate,
            "total": tot,
        })

    return success_response(data={
        "day_of_week": day_breakdown,
        "time_of_day": time_breakdown,
    })

@analytics_bp.route("/correlations", methods=["GET"])
@jwt_required
def get_correlations():
    """Sleep vs completion and mood/energy analysis."""
    user = g.current_user
    failures = FailureLog.query.filter_by(user_id=user.id).all()

    sleep_data = []
    mood_data = []
    energy_data = []
    workload_data = []

    for f in failures:
        if f.sleep_duration is not None:
            sleep_data.append({"sleep": f.sleep_duration, "reason": f.reason})
        if f.mood_rating is not None:
            mood_data.append({"mood": f.mood_rating, "reason": f.reason})
        if f.energy_rating is not None:
            energy_data.append({"energy": f.energy_rating, "reason": f.reason})
        if f.workload_rating is not None:
            workload_data.append({"workload": f.workload_rating, "reason": f.reason})

    avg_sleep = round(sum(d["sleep"] for d in sleep_data) / len(sleep_data), 1) if sleep_data else None
    avg_mood = round(sum(d["mood"] for d in mood_data) / len(mood_data), 1) if mood_data else None
    avg_energy = round(sum(d["energy"] for d in energy_data) / len(energy_data), 1) if energy_data else None
    avg_workload = round(sum(d["workload"] for d in workload_data) / len(workload_data), 1) if workload_data else None

    return success_response(data={
        "averages": {
            "avg_sleep_hours": avg_sleep,
            "avg_mood_rating": avg_mood,
            "avg_energy_rating": avg_energy,
            "avg_workload_rating": avg_workload,
        },
        "sleep_counts": len(sleep_data),
        "mood_counts": len(mood_data),
        "energy_counts": len(energy_data),
        "workload_counts": len(workload_data),
        "sufficient_data": len(failures) >= 5,
    })
