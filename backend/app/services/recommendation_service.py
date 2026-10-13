import json
from app.extensions import db
from app.models.recommendation import Recommendation
from app.models.habit import Habit
from app.analysis.pattern_detector import PatternDetector

class RecommendationEngine:
    """
    Translates detected failure patterns into actionable, deterministic recommendations.
    Saves recommendations to the database and avoids duplicate active suggestions.
    """

    def __init__(self, user_id: int):
        self.user_id = user_id

    def generate_recommendations(self):
        detector = PatternDetector(self.user_id)
        analysis_result = detector.detect_all_patterns()

        if not analysis_result.get("sufficient_data"):
            # Provide initial helpful onboarding recommendation if none exist
            self._ensure_starter_recommendation()
            return Recommendation.query.filter_by(user_id=self.user_id).order_by(Recommendation.created_at.desc()).all()

        patterns = analysis_result.get("patterns", [])
        created_count = 0

        for pattern in patterns:
            p_type = pattern.get("type")
            stats = pattern.get("supporting_stats", {})

            rec_data = None

            if p_type == "time_of_day":
                best_time = stats.get("best_time", "Morning")
                worst_time = stats.get("worst_time", "Evening")
                rec_data = {
                    "title": f"Shift Challenging Habits to {best_time}",
                    "explanation": (
                        f"Your completion rate is {stats.get('best_rate')}% in the {best_time.lower()}, "
                        f"compared to {stats.get('worst_rate')}% in the {worst_time.lower()}."
                    ),
                    "suggested_action": f"Adjust your habit schedule by moving lower-performing routines into your {best_time.lower()} window where energy and focus are highest.",
                    "identified_pattern": f"Time of Day ({best_time} > {worst_time})",
                    "confidence_score": pattern.get("confidence_score", 0.75),
                    "evidence_summary": json.dumps(stats),
                }

            elif p_type == "failure_reason":
                top_reason = stats.get("top_reason")
                if top_reason == "Distraction":
                    rec_data = {
                        "title": "Deploy Friction-Based Distraction Shielding",
                        "explanation": f"Distraction was cited in {stats.get('percentage')}% of your logged habit interruptions.",
                        "suggested_action": "Use website blockers, leave your phone in another room, or establish a dedicated tidy desk before initiating this habit.",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.75),
                        "evidence_summary": json.dumps(stats),
                    }
                elif top_reason == "Lack of time":
                    rec_data = {
                        "title": "Adopt the 2-Minute Habit Scale-Down Rule",
                        "explanation": f"Time scarcity caused {stats.get('percentage')}% of your habit failures.",
                        "suggested_action": "On busy days, execute an emergency micro-version (e.g., 5 push-ups or 1 page read) to keep the streak alive without needing a full block of time.",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.75),
                        "evidence_summary": json.dumps(stats),
                    }
                elif top_reason in ["Habit was too difficult", "Tiredness"]:
                    rec_data = {
                        "title": "Reduce Target Duration to Lower Activation Resistance",
                        "explanation": f"'{top_reason}' was responsible for {stats.get('percentage')}% of session breakdowns.",
                        "suggested_action": "Cut your scheduled duration in half for the next 7 days. Once consistency is automatic, gradually increase duration by 10% each week.",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.75),
                        "evidence_summary": json.dumps(stats),
                    }
                elif top_reason == "Low motivation":
                    rec_data = {
                        "title": "Implement Habit Stacking & Temptation Bundling",
                        "explanation": f"Low motivation accounted for {stats.get('percentage')}% of missed commitments.",
                        "suggested_action": "Pair this habit with an established routine: 'Immediately after I make my morning coffee, I will complete 10 minutes of study.'",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.75),
                        "evidence_summary": json.dumps(stats),
                    }
                elif top_reason == "Forgetfulness":
                    rec_data = {
                        "title": "Set Contextual Visual Triggers & Timers",
                        "explanation": f"Forgetfulness was recorded in {stats.get('percentage')}% of habit misses.",
                        "suggested_action": "Place your materials (book, running shoes, IDE workspace) in plain sight the night before and set a phone alarm 10 minutes prior.",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.75),
                        "evidence_summary": json.dumps(stats),
                    }
                else:
                    rec_data = {
                        "title": f"Targeted Countermeasures for {top_reason}",
                        "explanation": f"{top_reason} represents {stats.get('percentage')}% of your recorded obstacles.",
                        "suggested_action": "Reflect on this friction point and prepare an 'If-Then' implementation plan: 'If this obstacle occurs, then I will take this predefined action.'",
                        "identified_pattern": f"Top Failure Reason: {top_reason}",
                        "confidence_score": pattern.get("confidence_score", 0.7),
                        "evidence_summary": json.dumps(stats),
                    }

            elif p_type == "sleep_impact":
                rec_data = {
                    "title": "Prioritize 7+ Hours Rest Before Key Habits",
                    "explanation": f"In {stats.get('percentage')}% of recorded failures, sleep was below 6.5 hours (avg: {stats.get('avg_sleep_hours')} hrs).",
                    "suggested_action": "Establish an evening wind-down routine 45 minutes before bed. When under-rested, schedule lighter mental tasks instead of grueling sessions.",
                    "identified_pattern": "Sleep Shortage Link",
                    "confidence_score": pattern.get("confidence_score", 0.8),
                    "evidence_summary": json.dumps(stats),
                }

            elif p_type == "duration_impact":
                rec_data = {
                    "title": "Partition Long Habits into 25-Minute Pomodoros",
                    "explanation": f"Habits under 25 minutes succeed {stats.get('short_rate')}% of the time, vs {stats.get('long_rate')}% for sessions over 50 minutes.",
                    "suggested_action": "Cap your primary commitment at 25 minutes. If feeling energized after 25 minutes, treat additional time as an optional bonus rather than mandatory.",
                    "identified_pattern": "Session Length Friction",
                    "confidence_score": pattern.get("confidence_score", 0.8),
                    "evidence_summary": json.dumps(stats),
                }

            if rec_data:
                # Check if identical active title already exists for user
                existing = Recommendation.query.filter_by(
                    user_id=self.user_id,
                    title=rec_data["title"],
                    status="active"
                ).first()

                if not existing:
                    rec = Recommendation(
                        user_id=self.user_id,
                        title=rec_data["title"],
                        explanation=rec_data["explanation"],
                        suggested_action=rec_data["suggested_action"],
                        identified_pattern=rec_data.get("identified_pattern", ""),
                        confidence_score=rec_data.get("confidence_score", 0.75),
                        evidence_summary=rec_data.get("evidence_summary", ""),
                        status="active"
                    )
                    db.session.add(rec)
                    created_count += 1

        if created_count > 0:
            db.session.commit()

        return Recommendation.query.filter_by(user_id=self.user_id).order_by(Recommendation.created_at.desc()).all()

    def _ensure_starter_recommendation(self):
        count = Recommendation.query.filter_by(user_id=self.user_id).count()
        if count == 0:
            starter = Recommendation(
                user_id=self.user_id,
                title="Begin Logging Contextual Failure Factors",
                explanation="HabitLens discovers patterns by comparing your successful completions with days where friction occurs.",
                suggested_action="Whenever you miss a scheduled session, take 15 seconds to log the reason and your approximate sleep/energy. Patterns emerge within 7 to 10 days.",
                identified_pattern="Initial Setup & Habit Foundation",
                confidence_score=0.9,
                evidence_summary=json.dumps({"stage": "Onboarding", "recommended_target": "Log 7 entries"}),
                status="active"
            )
            db.session.add(starter)
            db.session.commit()
