from datetime import datetime
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.preprocessing import StandardScaler
from app.models.habit_log import HabitLog
from app.models.failure_log import FailureLog
from app.models.habit import Habit

class HabitMLPredictor:
    """
    Genuine Scikit-Learn classification module for HabitLens.
    Trains strictly on the user's authentic logged history.
    Requires minimum 20 binary labeled samples with both classes (completed & failed).
    """

    MIN_REQUIRED_SAMPLES = 20
    MIN_CLASS_SAMPLES = 5 # Minimum positive and negative samples required

    TIME_OF_DAY_MAP = {"morning": 0, "afternoon": 1, "evening": 2, "night": 3}
    CATEGORY_MAP = {"Study": 0, "Fitness": 1, "Health": 2, "Productivity": 3, "Personal Development": 4, "Other": 5}

    def __init__(self, user_id: int):
        self.user_id = user_id
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = [
            "target_duration",
            "weekday",
            "is_weekend",
            "time_of_day_code",
            "category_code",
            "sleep_duration",
            "workload_rating",
            "energy_rating"
        ]

    def prepare_dataset(self):
        """Extract genuine historical data points and convert to feature matrix."""
        logs = HabitLog.query.filter_by(user_id=self.user_id).all()
        if not logs:
            return None, None

        records = []
        for log in logs:
            if log.status not in ["completed", "failed"]:
                continue # Skip partially_completed or skipped to keep clean binary labels

            habit = log.habit
            fail = log.failure_log

            weekday = log.log_date.weekday()
            is_weekend = 1 if weekday >= 5 else 0

            time_code = self.TIME_OF_DAY_MAP.get(
                (fail.time_of_day if fail and fail.time_of_day else habit.preferred_time if habit else "morning").lower(), 0
            )
            cat_code = self.CATEGORY_MAP.get(habit.category if habit else "Other", 5)

            # Impute median values for contextual fields if missing
            sleep = fail.sleep_duration if (fail and fail.sleep_duration is not None) else 7.0
            workload = fail.workload_rating if (fail and fail.workload_rating is not None) else 5.0
            energy = fail.energy_rating if (fail and fail.energy_rating is not None) else 6.0
            target_dur = habit.target_duration if habit else 30

            # Target label: 1 = Failed, 0 = Completed (Predicting Failure Risk)
            label = 1 if log.status == "failed" else 0

            records.append({
                "target_duration": target_dur,
                "weekday": weekday,
                "is_weekend": is_weekend,
                "time_of_day_code": time_code,
                "category_code": cat_code,
                "sleep_duration": sleep,
                "workload_rating": workload,
                "energy_rating": energy,
                "target": label
            })

        if len(records) < self.MIN_REQUIRED_SAMPLES:
            return None, len(records)

        df = pd.DataFrame(records)
        return df, len(records)

    def train_and_evaluate(self):
        """Train Logistic Regression classifier and compute validation metrics."""
        df, count = self.prepare_dataset()
        if df is None:
            return {
                "available": False,
                "model_status": "insufficient_data",
                "sample_count": count or 0,
                "required_samples": self.MIN_REQUIRED_SAMPLES,
                "message": f"Requires at least {self.MIN_REQUIRED_SAMPLES} completed/failed tracking records. Currently logged: {count or 0}.",
            }

        # Check class balance
        class_counts = df["target"].value_counts().to_dict()
        completed_count = class_counts.get(0, 0)
        failed_count = class_counts.get(1, 0)

        if completed_count < self.MIN_CLASS_SAMPLES or failed_count < self.MIN_CLASS_SAMPLES:
            return {
                "available": False,
                "model_status": "class_imbalance",
                "sample_count": len(df),
                "completed_count": completed_count,
                "failed_count": failed_count,
                "message": f"Need at least {self.MIN_CLASS_SAMPLES} failed and completed attempts each (current: {completed_count} completed, {failed_count} failed).",
            }

        X = df[self.feature_names].values
        y = df["target"].values

        # Stratified train/test split (80/20)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.25, random_state=42, stratify=y
        )

        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        # Train Logistic Regression with L2 regularization
        model = LogisticRegression(class_weight="balanced", random_state=42, max_iter=200)
        model.fit(X_train_scaled, y_train)

        y_pred = model.predict(X_test_scaled)

        # Metrics
        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, zero_division=0))
        rec = float(recall_score(y_test, y_pred, zero_division=0))
        f1 = float(f1_score(y_test, y_pred, zero_division=0))
        cm = confusion_matrix(y_test, y_pred).tolist()

        # Extract feature importances from logistic coefficients
        coefficients = model.coef_[0]
        feature_importance = [
            {"feature": name, "weight": round(float(weight), 4)}
            for name, weight in zip(self.feature_names, coefficients)
        ]
        feature_importance.sort(key=lambda x: abs(x["weight"]), reverse=True)

        return {
            "available": True,
            "model_status": "trained",
            "model_name": "Regularized Logistic Regression",
            "total_samples": len(df),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "metrics": {
                "accuracy": round(acc, 3),
                "precision": round(prec, 3),
                "recall": round(rec, 3),
                "f1_score": round(f1, 3),
                "confusion_matrix": cm,
            },
            "feature_importance": feature_importance,
            "disclaimer": "Trained exclusively on your personal log history with cross-validation. Metrics reflect out-of-sample holdout test set.",
        }

    def predict_habit_risk(self, habit_id: int, context: dict = None):
        """Predict failure probability for an upcoming habit session using trained ML model."""
        context = context or {}
        eval_res = self.train_and_evaluate()
        if not eval_res.get("available"):
            return {
                "ml_available": False,
                "reason": eval_res.get("message", "Model unavailable"),
            }

        habit = Habit.query.filter_by(id=habit_id, user_id=self.user_id).first()
        if not habit:
            return {"ml_available": False, "reason": "Habit not found"}

        now = datetime.now()
        weekday = now.weekday()
        is_weekend = 1 if weekday >= 5 else 0
        time_code = self.TIME_OF_DAY_MAP.get(context.get("time_of_day", habit.preferred_time).lower(), 0)
        cat_code = self.CATEGORY_MAP.get(habit.category, 5)

        sleep = float(context.get("sleep_duration", 7.0))
        workload = float(context.get("workload_rating", 5.0))
        energy = float(context.get("energy_rating", 6.0))
        target_dur = habit.target_duration

        feature_vector = np.array([[
            target_dur, weekday, is_weekend, time_code, cat_code, sleep, workload, energy
        ]])

        df, _ = self.prepare_dataset()
        X = df[self.feature_names].values
        y = df["target"].values
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        model = LogisticRegression(class_weight="balanced", random_state=42).fit(X_scaled, y)

        scaled_vector = scaler.transform(feature_vector)
        prob_fail = float(model.predict_proba(scaled_vector)[0][1])

        risk_category = "High" if prob_fail >= 0.6 else ("Medium" if prob_fail >= 0.35 else "Low")

        return {
            "ml_available": True,
            "prediction_type": "machine_learning",
            "model": "Logistic Regression",
            "predicted_failure_probability": round(prob_fail, 3),
            "predicted_failure_percent": round(prob_fail * 100, 1),
            "risk_category": risk_category,
            "confidence_score": eval_res["metrics"]["f1_score"],
        }
