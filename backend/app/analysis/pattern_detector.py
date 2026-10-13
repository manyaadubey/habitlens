import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.models.habit import Habit

class PatternDetector:
    """
    Statistical pattern detection engine for HabitLens.
    Extracts transparent, evidence-based habit patterns and correlations.
    Adheres strictly to minimum sample sizes and clear evidence labels.
    """

    MIN_TOTAL_LOGS_FOR_PATTERNS = 5
    MIN_OBSERVATIONS_FOR_SUBGROUP = 3
    MIN_HIGH_CONFIDENCE_LOGS = 14

    def __init__(self, user_id: int):
        self.user_id = user_id

    def fetch_data(self):
        """Fetch all user logs and failures joined together into a pandas DataFrame."""
        logs = HabitLog.query.filter_by(user_id=self.user_id).all()
        if not logs:
            return pd.DataFrame()

        records = []
        for log in logs:
            habit = log.habit
            fail = log.failure_log
            weekday_name = log.log_date.strftime("%A")
            weekday_idx = log.log_date.weekday() # 0 = Monday, 6 = Sunday

            records.append({
                "log_id": log.id,
                "habit_id": log.habit_id,
                "habit_name": habit.name if habit else "Unknown",
                "category": habit.category if habit else "Other",
                "log_date": log.log_date,
                "weekday": weekday_name,
                "is_weekend": weekday_idx >= 5,
                "status": log.status,
                "is_success": 1 if log.status == "completed" else (0 if log.status in ["failed", "partially_completed"] else None),
                "is_failed": 1 if log.status == "failed" else 0,
                "actual_duration": log.actual_duration,
                "target_duration": habit.target_duration if habit else 30,
                "preferred_time": habit.preferred_time if habit else "morning",
                # Failure details
                "failure_reason": fail.reason if fail else None,
                "sleep_duration": fail.sleep_duration if fail else None,
                "mood_rating": fail.mood_rating if fail else None,
                "energy_rating": fail.energy_rating if fail else None,
                "workload_rating": fail.workload_rating if fail else None,
                "time_of_day": fail.time_of_day if (fail and fail.time_of_day) else (habit.preferred_time if habit else "morning"),
                "screen_time": fail.screen_time if fail else None,
            })

        df = pd.DataFrame(records)
        return df

    def detect_all_patterns(self):
        """Run all detection algorithms and return structured patterns list and summary."""
        df = self.fetch_data()
        patterns = []

        if df.empty or len(df[df["is_success"].notnull()]) < self.MIN_TOTAL_LOGS_FOR_PATTERNS:
            return {
                "patterns": [],
                "sufficient_data": False,
                "total_observations": len(df),
                "message": f"At least {self.MIN_TOTAL_LOGS_FOR_PATTERNS} recorded habit attempts are required to detect reliable patterns. Keep logging your daily habits!",
            }

        # Filter to completed/failed attempts for outcome-based analyses
        valid_df = df[df["is_success"].notnull()].copy()
        valid_df["is_success"] = valid_df["is_success"].astype(int)

        # 1. Time of Day Pattern
        time_pattern = self._analyze_time_of_day(valid_df)
        if time_pattern:
            patterns.append(time_pattern)

        # 2. Weekday vs Weekend Pattern
        day_pattern = self._analyze_weekdays(valid_df)
        if day_pattern:
            patterns.append(day_pattern)

        # 3. Top Failure Reason Pattern
        reason_pattern = self._analyze_failure_reasons(df)
        if reason_pattern:
            patterns.append(reason_pattern)

        # 4. Sleep vs Failure Correlation
        sleep_pattern = self._analyze_sleep_correlation(df)
        if sleep_pattern:
            patterns.append(sleep_pattern)

        # 5. Energy and Mood vs Failure Correlation
        energy_pattern = self._analyze_energy_mood_correlation(df)
        if energy_pattern:
            patterns.append(energy_pattern)

        # 6. Recent Momentum vs Historical
        momentum_pattern = self._analyze_recent_momentum(valid_df)
        if momentum_pattern:
            patterns.append(momentum_pattern)

        # 7. Habit Difficulty / Target Duration Pattern
        duration_pattern = self._analyze_duration_impact(valid_df)
        if duration_pattern:
            patterns.append(duration_pattern)

        return {
            "patterns": patterns,
            "sufficient_data": True,
            "total_observations": len(valid_df),
            "message": "Analysis completed using your recorded tracking history.",
        }

    def _get_evidence_level(self, sample_size: int, difference: float):
        if sample_size < self.MIN_HIGH_CONFIDENCE_LOGS or difference < 15.0:
            return "Early Observation", 0.55
        elif sample_size < 30:
            return "Moderate Evidence", 0.75
        else:
            return "Strong Pattern", 0.90

    def _analyze_time_of_day(self, df: pd.DataFrame):
        time_grouped = df.groupby("time_of_day")["is_success"].agg(["count", "mean", "sum"]).reset_index()
        time_grouped = time_grouped[time_grouped["count"] >= self.MIN_OBSERVATIONS_FOR_SUBGROUP]

        if len(time_grouped) < 2:
            return None

        best_row = time_grouped.sort_values(by="mean", ascending=False).iloc[0]
        worst_row = time_grouped.sort_values(by="mean", ascending=True).iloc[0]

        diff = (best_row["mean"] - worst_row["mean"]) * 100
        if diff >= 15.0:
            best_time = best_row["time_of_day"].capitalize()
            worst_time = worst_row["time_of_day"].capitalize()
            total_samples = int(best_row["count"] + worst_row["count"])
            evidence_label, conf = self._get_evidence_level(total_samples, diff)

            best_rate = round(best_row["mean"] * 100, 1)
            worst_rate = round(worst_row["mean"] * 100, 1)

            title = f"Higher Completion in {best_time} Sessions"
            explanation = (
                f"You complete {best_rate}% of habits attempted in the {best_time.lower()} "
                f"compared to only {worst_rate}% in the {worst_time.lower()}. "
                f"This difference of {round(diff, 1)}% highlights a meaningful daily timing effect."
            )

            return {
                "type": "time_of_day",
                "title": title,
                "explanation": explanation,
                "category": "Timing",
                "supporting_stats": {
                    "best_time": best_time,
                    "best_rate": best_rate,
                    "worst_time": worst_time,
                    "worst_rate": worst_rate,
                    "sample_size": total_samples,
                    "difference_pct": round(diff, 1),
                },
                "evidence_label": evidence_label,
                "confidence_score": conf,
            }
        return None

    def _analyze_weekdays(self, df: pd.DataFrame):
        weekend_grouped = df.groupby("is_weekend")["is_success"].agg(["count", "mean"]).reset_index()
        if len(weekend_grouped) == 2 and all(weekend_grouped["count"] >= self.MIN_OBSERVATIONS_FOR_SUBGROUP):
            weekday_rate = round(weekend_grouped[weekend_grouped["is_weekend"] == False]["mean"].values[0] * 100, 1)
            weekend_rate = round(weekend_grouped[weekend_grouped["is_weekend"] == True]["mean"].values[0] * 100, 1)
            diff = abs(weekday_rate - weekend_rate)

            if diff >= 15.0:
                weekday_wins = weekday_rate > weekend_rate
                better = "Weekdays" if weekday_wins else "Weekends"
                lower = "Weekends" if weekday_wins else "Weekdays"
                high_pct = weekday_rate if weekday_wins else weekend_rate
                low_pct = weekend_rate if weekday_wins else weekday_rate
                total_samples = int(weekend_grouped["count"].sum())
                evidence_label, conf = self._get_evidence_level(total_samples, diff)

                return {
                    "type": "day_of_week",
                    "title": f"Greater Consistency on {better}",
                    "explanation": (
                        f"Your habit completion rate is {high_pct}% on {better.lower()}, "
                        f"significantly higher than {low_pct}% on {lower.lower()}."
                    ),
                    "category": "Schedule",
                    "supporting_stats": {
                        "weekday_rate": weekday_rate,
                        "weekend_rate": weekend_rate,
                        "difference_pct": round(diff, 1),
                        "sample_size": total_samples,
                    },
                    "evidence_label": evidence_label,
                    "confidence_score": conf,
                }
        return None

    def _analyze_failure_reasons(self, df: pd.DataFrame):
        failed = df[df["failure_reason"].notnull()]
        if len(failed) < self.MIN_OBSERVATIONS_FOR_SUBGROUP:
            return None

        reason_counts = failed["failure_reason"].value_counts()
        if reason_counts.empty:
            return None

        top_reason = reason_counts.index[0]
        top_count = int(reason_counts.iloc[0])
        total_failures = len(failed)
        reason_pct = round((top_count / total_failures) * 100, 1)

        evidence_label, conf = self._get_evidence_level(total_failures, reason_pct)

        return {
            "type": "failure_reason",
            "title": f"Primary Obstacle: '{top_reason}'",
            "explanation": (
                f"'{top_reason}' accounts for {reason_pct}% ({top_count} out of {total_failures}) "
                f"of your logged habit failures. Addressing this specific hurdle offers the highest leverage."
            ),
            "category": "Failure Pattern",
            "supporting_stats": {
                "top_reason": top_reason,
                "count": top_count,
                "total_failures": total_failures,
                "percentage": reason_pct,
            },
            "evidence_label": evidence_label,
            "confidence_score": conf,
        }

    def _analyze_sleep_correlation(self, df: pd.DataFrame):
        sleep_df = df[df["sleep_duration"].notnull()]
        if len(sleep_df) < 5:
            return None

        # Compare sleep on failed vs succeeded logs if logged, or evaluate failure logs under 7h vs 7h+
        low_sleep_failures = len(sleep_df[sleep_df["sleep_duration"] < 6.5])
        avg_sleep = round(float(sleep_df["sleep_duration"].mean()), 1)
        total_sleep_logs = len(sleep_df)

        if low_sleep_failures >= 3 and (low_sleep_failures / total_sleep_logs) >= 0.5:
            pct = round((low_sleep_failures / total_sleep_logs) * 100, 1)
            evidence_label, conf = self._get_evidence_level(total_sleep_logs, pct)
            return {
                "type": "sleep_impact",
                "title": "Sleep Deprivation Strongly Associated with Failures",
                "explanation": (
                    f"In {pct}% of your logged failures with recorded sleep, you had less than 6.5 hours of rest "
                    f"(average recorded sleep: {avg_sleep} hrs). Fatigue appears to impair your habit initiation."
                ),
                "category": "Physiology",
                "supporting_stats": {
                    "avg_sleep_hours": avg_sleep,
                    "low_sleep_count": low_sleep_failures,
                    "total_entries": total_sleep_logs,
                    "percentage": pct,
                },
                "evidence_label": evidence_label,
                "confidence_score": conf,
            }
        return None

    def _analyze_energy_mood_correlation(self, df: pd.DataFrame):
        valid = df[df["energy_rating"].notnull()]
        if len(valid) < 4:
            return None

        avg_energy = round(float(valid["energy_rating"].mean()), 1)
        low_energy_count = len(valid[valid["energy_rating"] <= 4])
        total = len(valid)

        if low_energy_count >= 3:
            pct = round((low_energy_count / total) * 100, 1)
            evidence_label, conf = self._get_evidence_level(total, pct)
            return {
                "type": "energy_mood",
                "title": "Low Energy (<=4/10) Precedes Habit Breakdown",
                "explanation": (
                    f"Your average energy rating when habits broke down was {avg_energy}/10. "
                    f"{pct}% of failures occurred when energy was 4 or lower."
                ),
                "category": "Energy & Mood",
                "supporting_stats": {
                    "average_energy": avg_energy,
                    "low_energy_count": low_energy_count,
                    "total_recorded": total,
                    "percentage": pct,
                },
                "evidence_label": evidence_label,
                "confidence_score": conf,
            }
        return None

    def _analyze_recent_momentum(self, df: pd.DataFrame):
        if len(df) < 10:
            return None

        # Sort chronologically
        df_sorted = df.sort_values(by="log_date", ascending=True)
        recent = df_sorted.tail(7)
        prior = df_sorted.iloc[:-7]

        if len(prior) < 5:
            return None

        recent_rate = round(float(recent["is_success"].mean()) * 100, 1)
        prior_rate = round(float(prior["is_success"].mean()) * 100, 1)
        diff = recent_rate - prior_rate

        if abs(diff) >= 15.0:
            trend = "Surge" if diff > 0 else "Decline"
            evidence_label, conf = self._get_evidence_level(len(df), abs(diff))
            actionable = "building momentum" if diff > 0 else "at risk of habit atrophy"

            return {
                "type": "momentum_trend",
                "title": f"Recent 7-Day Performance {trend}",
                "explanation": (
                    f"Your completion rate over the last 7 entries is {recent_rate}%, "
                    f"compared to your historical baseline of {prior_rate}% ({'+' if diff > 0 else ''}{round(diff, 1)}%). "
                    f"You are currently {actionable}."
                ),
                "category": "Momentum",
                "supporting_stats": {
                    "recent_rate": recent_rate,
                    "baseline_rate": prior_rate,
                    "difference_pct": round(diff, 1),
                    "recent_count": len(recent),
                },
                "evidence_label": evidence_label,
                "confidence_score": conf,
            }
        return None

    def _analyze_duration_impact(self, df: pd.DataFrame):
        grouped = df.groupby(pd.cut(df["target_duration"], bins=[0, 25, 50, 180], labels=["Short (<=25m)", "Medium (26-50m)", "Long (50m+)"]))["is_success"].agg(["count", "mean"]).reset_index()
        grouped = grouped[grouped["count"] >= 3]

        if len(grouped) >= 2:
            short_row = grouped[grouped["target_duration"] == "Short (<=25m)"]
            long_row = grouped[grouped["target_duration"] == "Long (50m+)"]

            if not short_row.empty and not long_row.empty:
                short_rate = round(short_row["mean"].values[0] * 100, 1)
                long_rate = round(long_row["mean"].values[0] * 100, 1)
                diff = short_rate - long_rate

                if diff >= 20.0:
                    evidence_label, conf = self._get_evidence_level(int(short_row["count"].values[0] + long_row["count"].values[0]), diff)
                    return {
                        "type": "duration_impact",
                        "title": "Shorter Habit Durations Yield Far Higher Success",
                        "explanation": (
                            f"Habits scoped to 25 minutes or fewer have a {short_rate}% success rate, "
                            f"versus {long_rate}% for commitments over 50 minutes. Friction increases with session length."
                        ),
                        "category": "Design & Scope",
                        "supporting_stats": {
                            "short_rate": short_rate,
                            "long_rate": long_rate,
                            "difference_pct": round(diff, 1),
                        },
                        "evidence_label": evidence_label,
                        "confidence_score": conf,
                    }
        return None
