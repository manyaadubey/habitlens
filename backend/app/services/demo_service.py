import random
from datetime import date, timedelta
from app.extensions import db
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.models.recommendation import Recommendation

DEMO_HABITS = [
    {
        "name": "DSA & LeetCode Practice [Demo]",
        "category": "Study",
        "frequency": "daily",
        "target_duration": 45,
        "preferred_time": "evening",
        "description": "Solve 2 problems on data structures and algorithms.",
        "success_rate": 0.60, # Struggles more in the evening due to fatigue
    },
    {
        "name": "Morning Gym & Cardio [Demo]",
        "category": "Fitness",
        "frequency": "weekdays",
        "target_duration": 40,
        "preferred_time": "morning",
        "description": "Strength training or 5k running session.",
        "success_rate": 0.85, # High success in morning
    },
    {
        "name": "Deep Work Reading [Demo]",
        "category": "Personal Development",
        "frequency": "daily",
        "target_duration": 25,
        "preferred_time": "night",
        "description": "Read technical or non-fiction book chapter.",
        "success_rate": 0.50, # High failure due to screen time / distraction
    },
    {
        "name": "Mindfulness & Meditation [Demo]",
        "category": "Health",
        "frequency": "daily",
        "target_duration": 15,
        "preferred_time": "morning",
        "description": "15-minute breathwork and mindfulness session.",
        "success_rate": 0.80,
    }
]

FAILURE_REASONS_DISTRIBUTION = [
    ("Distraction", 0.30),
    ("Tiredness", 0.25),
    ("Lack of time", 0.20),
    ("Low motivation", 0.15),
    ("Stress", 0.10),
]

def choose_reason():
    r = random.random()
    cumulative = 0.0
    for reason, weight in FAILURE_REASONS_DISTRIBUTION:
        cumulative += weight
        if r <= cumulative:
            return reason
    return "Distraction"

class DemoDataService:
    @staticmethod
    def seed_demo_data(user_id: int):
        # First remove any prior demo data
        DemoDataService.clear_demo_data(user_id)

        created_habits = []
        today = date.today()

        for h_def in DEMO_HABITS:
            habit = Habit(
                user_id=user_id,
                name=h_def["name"],
                description=h_def["description"],
                category=h_def["category"],
                frequency=h_def["frequency"],
                target_duration=h_def["target_duration"],
                preferred_time=h_def["preferred_time"],
                start_date=today - timedelta(days=28),
                is_active=True,
                is_demo=True,
            )
            habit.set_target_days(["Mon", "Tue", "Wed", "Thu", "Fri"] if h_def["frequency"] == "weekdays" else ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
            db.session.add(habit)
            created_habits.append((habit, h_def["success_rate"]))

        db.session.flush()

        # Generate 28 days of logs
        for days_ago in range(28, 0, -1):
            log_date = today - timedelta(days=days_ago)
            is_weekend = log_date.weekday() >= 5

            for habit, base_rate in created_habits:
                if habit.frequency == "weekdays" and is_weekend:
                    continue

                # Adjust probability: morning habits higher success, evening habits lower, weekends differ
                prob = base_rate
                if habit.preferred_time == "morning":
                    prob += 0.1
                elif habit.preferred_time in ["evening", "night"]:
                    prob -= 0.15

                is_success = random.random() < prob

                if is_success:
                    status = "completed"
                    actual_dur = habit.target_duration + random.choice([-5, 0, 5, 10])
                    notes = "Finished smoothly with good focus."
                else:
                    # 80% failed, 20% partially completed
                    status = "failed" if random.random() < 0.8 else "partially_completed"
                    actual_dur = max(5, int(habit.target_duration * 0.4))
                    notes = "Session disrupted before full completion."

                log = HabitLog(
                    user_id=user_id,
                    habit_id=habit.id,
                    log_date=log_date,
                    status=status,
                    actual_duration=actual_dur,
                    notes=notes,
                )
                db.session.add(log)
                db.session.flush()

                if status in ["failed", "partially_completed"]:
                    reason = choose_reason()
                    # Correlated failure metrics: low sleep and lower energy on failed days
                    sleep = round(random.uniform(4.5, 6.2), 1) if reason in ["Tiredness", "Stress"] else round(random.uniform(5.5, 7.0), 1)
                    energy = random.randint(2, 5)
                    mood = random.randint(3, 6)
                    workload = random.randint(6, 9) if reason == "Lack of time" else random.randint(4, 8)
                    screen_time = round(random.uniform(4.0, 7.5), 1) if reason == "Distraction" else round(random.uniform(2.5, 5.0), 1)

                    fail = FailureLog(
                        user_id=user_id,
                        habit_id=habit.id,
                        habit_log_id=log.id,
                        reason=reason,
                        sleep_duration=sleep,
                        mood_rating=mood,
                        energy_rating=energy,
                        workload_rating=workload,
                        time_of_day=habit.preferred_time,
                        screen_time=screen_time,
                        notes=f"Logged during demo: {reason.lower()} caused friction.",
                    )
                    db.session.add(fail)

        db.session.commit()
        return len(created_habits)

    @staticmethod
    def clear_demo_data(user_id: int):
        demo_habits = Habit.query.filter_by(user_id=user_id, is_demo=True).all()
        habit_ids = [h.id for h in demo_habits]

        if habit_ids:
            # Delete associated failure logs, habit logs, and recommendations
            FailureLog.query.filter(FailureLog.habit_id.in_(habit_ids)).delete(synchronize_session=False)
            HabitLog.query.filter(HabitLog.habit_id.in_(habit_ids)).delete(synchronize_session=False)
            Recommendation.query.filter(Recommendation.habit_id.in_(habit_ids)).delete(synchronize_session=False)
            Habit.query.filter(Habit.id.in_(habit_ids)).delete(synchronize_session=False)

        db.session.commit()
        return len(habit_ids)
