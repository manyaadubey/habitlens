from datetime import date, datetime
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog

class RiskScorer:
    """
    Transparent Habit Failure Risk Scorer.
    Estimates upcoming failure risk using transparent heuristics and observed historical statistics.
    Explicitly categorizes estimation type: 'heuristic' vs 'statistical_baseline'.
    """

    @staticmethod
    def assess_habit_risk(habit_id: int, user_id: int, context: dict = None) -> dict:
        context = context or {}
        habit = Habit.query.filter_by(id=habit_id, user_id=user_id).first()
        if not habit:
            return {
                "error": "Habit not found",
                "risk_category": "Unknown",
                "risk_score": 0,
            }

        logs = HabitLog.query.filter_by(habit_id=habit_id, user_id=user_id).order_by(HabitLog.log_date.desc()).all()
        total_logs = len(logs)

        # Baseline factors list
        contributing_factors = []
        base_risk_points = 20 # Start at low base risk (0 to 100)

        if total_logs < 3:
            return {
                "habit_id": habit.id,
                "habit_name": habit.name,
                "assessment_type": "heuristic",
                "risk_category": "Medium",
                "risk_score": 35,
                "confidence": "Low (Insufficient History)",
                "data_points": total_logs,
                "contributing_factors": [
                    {
                        "factor": "New / Limited Tracking",
                        "impact": "+15 risk",
                        "detail": f"Only {total_logs} log(s) recorded for this habit so far. Habits take 14+ consistent days to stabilize."
                    }
                ],
                "suggested_mitigation": "Start with a 10-minute micro-version to establish streak consistency.",
                "explanation": "Score is generated via initial heuristic rules because there are fewer than 3 historical logs."
            }

        # Calculate historical failure rate
        completed = [l for l in logs if l.status == "completed"]
        failed = [l for l in logs if l.status == "failed"]
        valid_attempts = len(completed) + len(failed)

        if valid_attempts > 0:
            hist_failure_rate = (len(failed) / valid_attempts) * 100
        else:
            hist_failure_rate = 30.0

        # Adjust score according to historical failure rate
        base_risk_points = int(hist_failure_rate * 0.5) # 50% weight from historical fail rate
        contributing_factors.append({
            "factor": "Historical Failure Rate",
            "impact": f"{round(hist_failure_rate, 1)}%",
            "detail": f"{len(failed)} failures out of {valid_attempts} logged attempts ({round(hist_failure_rate, 1)}%)."
        })

        # Factor: Recent Streak / Consecutive Failures
        recent_3 = logs[:3]
        recent_fails = sum(1 for l in recent_3 if l.status == "failed")
        if recent_fails >= 2:
            base_risk_points += 25
            contributing_factors.append({
                "factor": "Recent Failure Streak",
                "impact": "+25 risk",
                "detail": f"Missed {recent_fails} of the last 3 sessions. Attrition risk is elevated."
            })
        elif recent_fails == 0 and len(recent_3) >= 3 and all(l.status == "completed" for l in recent_3):
            base_risk_points -= 15
            contributing_factors.append({
                "factor": "Active Momentum",
                "impact": "-15 risk",
                "detail": "Last 3 consecutive sessions were fully completed."
            })

        # Factor: Target Duration
        if habit.target_duration > 45:
            base_risk_points += 15
            contributing_factors.append({
                "factor": "Long Session Duration",
                "impact": "+15 risk",
                "detail": f"Target is {habit.target_duration} minutes. Longer sessions encounter more scheduling friction."
            })
        elif habit.target_duration <= 20:
            base_risk_points -= 10
            contributing_factors.append({
                "factor": "Bite-Sized Duration",
                "impact": "-10 risk",
                "detail": f"Target is only {habit.target_duration} minutes, significantly lowering activation energy."
            })

        # Factor: Contextual inputs (if user checks risk for today/tomorrow)
        sleep = context.get("sleep_duration")
        if sleep is not None:
            try:
                s_val = float(sleep)
                if s_val < 6.0:
                    base_risk_points += 20
                    contributing_factors.append({
                        "factor": "Short Sleep Duration",
                        "impact": "+20 risk",
                        "detail": f"Reported sleep of {s_val} hours impairs willpower and executive function."
                    })
                elif s_val >= 7.5:
                    base_risk_points -= 10
                    contributing_factors.append({
                        "factor": "Well-Rested",
                        "impact": "-10 risk",
                        "detail": f"Reported sleep of {s_val} hours provides adequate cognitive energy."
                    })
            except (ValueError, TypeError):
                pass

        workload = context.get("workload_rating")
        if workload is not None:
            try:
                w_val = int(workload)
                if w_val >= 8:
                    base_risk_points += 15
                    contributing_factors.append({
                        "factor": "High Workload Intensity",
                        "impact": "+15 risk",
                        "detail": f"Workload rating {w_val}/10 indicates elevated stress and time constraints."
                    })
            except (ValueError, TypeError):
                pass

        # Clamp risk score between 5 and 95
        final_score = max(5, min(95, base_risk_points))

        if final_score < 35:
            category = "Low"
            mitigation = "Optimal conditions detected. Commit to your regular schedule and protect this focus block."
        elif final_score < 65:
            category = "Medium"
            mitigation = "Moderate friction anticipated. Set an alarm 15 minutes prior and prepare supplies in advance."
        else:
            category = "High"
            mitigation = "High breakdown risk. Scale down target to a 10-minute minimum viable session or shift to a calmer time slot."

        assessment_type = "statistical_baseline" if total_logs >= 7 else "heuristic"

        return {
            "habit_id": habit.id,
            "habit_name": habit.name,
            "assessment_type": assessment_type,
            "risk_category": category,
            "risk_score": final_score,
            "confidence": "High" if total_logs >= 15 else ("Moderate" if total_logs >= 7 else "Early"),
            "data_points": total_logs,
            "contributing_factors": contributing_factors,
            "suggested_mitigation": mitigation,
            "explanation": (
                f"Calculated using {assessment_type.replace('_', ' ')} based on {total_logs} logged entries and current context parameters."
            )
        }
