from datetime import date, timedelta
from flask import Blueprint, g
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.models.recommendation import Recommendation
from app.analysis.pattern_detector import PatternDetector
from app.services.recommendation_service import RecommendationEngine
from app.utils.auth import jwt_required
from app.utils.responses import success_response

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")

@dashboard_bp.route("", methods=["GET"])
@jwt_required
def get_dashboard_summary():
    user = g.current_user
    today = date.today()
    day_name = today.strftime("%a")
    is_weekend = today.weekday() >= 5

    # Habits
    all_habits = Habit.query.filter_by(user_id=user.id).all()
    active_habits = [h for h in all_habits if h.is_active]

    # All logs
    all_logs = HabitLog.query.filter_by(user_id=user.id).all()
    valid_logs = [l for l in all_logs if l.status in ["completed", "failed", "partially_completed"]]

    # Overall completion rate
    completed_count = sum(1 for l in valid_logs if l.status == "completed")
    total_valid = len(valid_logs)
    completion_rate = round((completed_count / total_valid) * 100, 1) if total_valid > 0 else 0

    # Current streak (consecutive days with at least one completed habit)
    current_streak = 0
    test_date = today
    # Check if today has completion; if not yet completed today, check starting yesterday
    today_completed = HabitLog.query.filter_by(user_id=user.id, log_date=today, status="completed").first()
    if not today_completed:
        test_date = today - timedelta(days=1)

    while True:
        had_completion = HabitLog.query.filter_by(user_id=user.id, log_date=test_date, status="completed").first()
        if had_completion:
            current_streak += 1
            test_date -= timedelta(days=1)
        else:
            break

    # Weekly performance (last 7 days by day)
    weekly_performance = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        day_logs = [l for l in all_logs if l.log_date == d]
        day_comp = sum(1 for l in day_logs if l.status == "completed")
        day_fail = sum(1 for l in day_logs if l.status == "failed")
        weekly_performance.append({
            "date": d.isoformat(),
            "day": d.strftime("%a"),
            "completed": day_comp,
            "failed": day_fail,
            "total": len(day_logs),
        })

    # Today's scheduled habits
    today_habits = []
    for h in active_habits:
        target_days = h.get_target_days()
        is_scheduled = True
        if h.frequency == "weekdays" and is_weekend:
            is_scheduled = False
        elif h.frequency == "weekends" and not is_weekend:
            is_scheduled = False
        elif h.frequency == "custom" and target_days:
            is_scheduled = day_name in target_days

        today_log = HabitLog.query.filter_by(habit_id=h.id, user_id=user.id, log_date=today).first()

        today_habits.append({
            "habit": h.to_dict(),
            "is_scheduled": is_scheduled,
            "status": today_log.status if today_log else "unlogged",
            "log": today_log.to_dict() if today_log else None,
        })

    # Most common failure reason
    failure_logs = FailureLog.query.filter_by(user_id=user.id).all()
    top_failure_reason = None
    if failure_logs:
        reason_counts = {}
        for fl in failure_logs:
            reason_counts[fl.reason] = reason_counts.get(fl.reason, 0) + 1
        top_reason_tuple = max(reason_counts.items(), key=lambda x: x[1])
        top_failure_reason = {
            "reason": top_reason_tuple[0],
            "count": top_reason_tuple[1],
            "total_failures": len(failure_logs),
            "percentage": round((top_reason_tuple[1] / len(failure_logs)) * 100, 1)
        }

    # Recent activity (last 5 logs)
    recent_logs = HabitLog.query.filter_by(user_id=user.id).order_by(HabitLog.log_date.desc(), HabitLog.created_at.desc()).limit(5).all()

    # Detected patterns (PatternDetector)
    detector = PatternDetector(user.id)
    pattern_results = detector.detect_all_patterns()

    # Recommendations (Active recommendations)
    engine = RecommendationEngine(user.id)
    recommendations = engine.generate_recommendations()

    greeting_name = user.settings.preferred_name if (user.settings and user.settings.preferred_name) else user.name

    return success_response(data={
        "user": {
            "name": greeting_name,
            "email": user.email,
        },
        "current_date": today.strftime("%A, %B %d, %Y"),
        "total_active_habits": len(active_habits),
        "total_habits": len(all_habits),
        "overall_completion_rate": completion_rate,
        "current_streak_days": current_streak,
        "total_tracked_logs": len(all_logs),
        "weekly_performance": weekly_performance,
        "today_habits": today_habits,
        "top_failure_reason": top_failure_reason,
        "recent_activity": [l.to_dict() for l in recent_logs],
        "patterns": pattern_results.get("patterns", [])[:3],
        "sufficient_data_for_patterns": pattern_results.get("sufficient_data", False),
        "recommendations": [r.to_dict() for r in recommendations if r.status == "active"][:3],
    })
