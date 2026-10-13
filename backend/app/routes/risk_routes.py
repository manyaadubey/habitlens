from flask import Blueprint, request, g
from app.analysis.risk_scorer import RiskScorer
from app.ml.failure_predictor import HabitMLPredictor
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response

risk_bp = Blueprint("risk", __name__, url_prefix="/api/risk")

@risk_bp.route("/assess/<int:habit_id>", methods=["POST", "GET"])
@jwt_required
def assess_risk(habit_id):
    context = {}
    if request.method == "POST":
        context = request.get_json() or {}

    # 1. Always compute transparent statistical/heuristic score
    baseline_result = RiskScorer.assess_habit_risk(habit_id, g.current_user.id, context)
    if "error" in baseline_result:
        return error_response(baseline_result["error"], 404)

    # 2. Check if Scikit-Learn ML prediction is viable
    ml_predictor = HabitMLPredictor(g.current_user.id)
    ml_result = ml_predictor.predict_habit_risk(habit_id, context)

    combined_response = {
        "habit_id": habit_id,
        "habit_name": baseline_result["habit_name"],
        "baseline_assessment": baseline_result,
        "ml_assessment": ml_result,
        "final_risk_category": ml_result["risk_category"] if ml_result.get("ml_available") else baseline_result["risk_category"],
        "final_risk_score": baseline_result["risk_score"],
        "suggested_mitigation": baseline_result["suggested_mitigation"],
        "notice": "HabitLens clearly differentiates heuristic risk rules, statistical baselines, and cross-validated ML models."
    }

    return success_response(data=combined_response)

@risk_bp.route("/ml-model", methods=["GET"])
@jwt_required
def get_ml_model_status():
    ml_predictor = HabitMLPredictor(g.current_user.id)
    evaluation = ml_predictor.train_and_evaluate()
    return success_response(data=evaluation)
