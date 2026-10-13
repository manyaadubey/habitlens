from flask import Blueprint, g
from app.analysis.pattern_detector import PatternDetector
from app.utils.auth import jwt_required
from app.utils.responses import success_response

insights_bp = Blueprint("insights", __name__, url_prefix="/api/insights")

@insights_bp.route("", methods=["GET"])
@jwt_required
def get_insights():
    user = g.current_user
    detector = PatternDetector(user.id)
    analysis = detector.detect_all_patterns()

    return success_response(data={
        "sufficient_data": analysis.get("sufficient_data", False),
        "total_observations": analysis.get("total_observations", 0),
        "message": analysis.get("message", ""),
        "insights": analysis.get("patterns", []),
        "scientific_note": "Correlations highlight operational friction patterns in your daily environment, not biological causation."
    })
