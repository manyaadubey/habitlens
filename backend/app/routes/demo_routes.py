from flask import Blueprint, g
from app.services.demo_service import DemoDataService
from app.utils.auth import jwt_required
from app.utils.responses import success_response

demo_bp = Blueprint("demo", __name__, url_prefix="/api/demo")

@demo_bp.route("/seed", methods=["POST"])
@jwt_required
def seed_demo_data():
    habit_count = DemoDataService.seed_demo_data(g.current_user.id)
    return success_response(
        data={"habits_created": habit_count},
        message=f"Sample demonstration data created with {habit_count} habits and 28 days of realistic history. All records are clearly tagged as Demo."
    )

@demo_bp.route("/clear", methods=["POST"])
@jwt_required
def clear_demo_data():
    cleared = DemoDataService.clear_demo_data(g.current_user.id)
    return success_response(
        data={"habits_removed": cleared},
        message=f"Cleared {cleared} demonstration habits and all associated records."
    )
