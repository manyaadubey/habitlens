from flask import Blueprint, request, g
from app.extensions import db
from app.models.recommendation import Recommendation
from app.services.recommendation_service import RecommendationEngine
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response

recommendation_bp = Blueprint("recommendations", __name__, url_prefix="/api/recommendations")

@recommendation_bp.route("", methods=["GET"])
@jwt_required
def get_recommendations():
    user = g.current_user
    engine = RecommendationEngine(user.id)
    recommendations = engine.generate_recommendations()

    status_filter = request.args.get("status") # active, completed, dismissed, helpful
    if status_filter:
        filtered = [r.to_dict() for r in recommendations if r.status == status_filter]
    else:
        filtered = [r.to_dict() for r in recommendations]

    return success_response(data=filtered)

@recommendation_bp.route("/<int:rec_id>", methods=["PUT"])
@jwt_required
def update_recommendation_status(rec_id):
    rec = Recommendation.query.filter_by(id=rec_id, user_id=g.current_user.id).first()
    if not rec:
        return error_response("Recommendation not found", 404)

    data = request.get_json() or {}
    new_status = data.get("status") # helpful, dismissed, completed, active
    if new_status not in ["helpful", "dismissed", "completed", "active"]:
        return error_response("Invalid status value", 400)

    rec.status = new_status
    db.session.commit()

    return success_response(data=rec.to_dict(), message=f"Recommendation marked as {new_status}")
