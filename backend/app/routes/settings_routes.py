from flask import Blueprint, request, g
from app.extensions import db
from app.models.user import User
from app.models.user_settings import UserSettings
from app.utils.auth import jwt_required
from app.utils.responses import success_response, error_response

settings_bp = Blueprint("settings", __name__, url_prefix="/api/settings")

@settings_bp.route("", methods=["GET"])
@jwt_required
def get_settings():
    settings = UserSettings.query.filter_by(user_id=g.current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=g.current_user.id, preferred_name=g.current_user.name)
        db.session.add(settings)
        db.session.commit()

    return success_response(data={
        "user": g.current_user.to_dict(),
        "settings": settings.to_dict()
    })

@settings_bp.route("", methods=["PUT"])
@jwt_required
def update_settings():
    data = request.get_json() or {}
    settings = UserSettings.query.filter_by(user_id=g.current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=g.current_user.id)
        db.session.add(settings)

    if "theme" in data:
        settings.theme = data["theme"]

    if "timezone" in data:
        settings.timezone = data["timezone"]
        g.current_user.timezone = data["timezone"]

    if "preferred_name" in data:
        settings.preferred_name = data["preferred_name"].strip()
        if settings.preferred_name:
            g.current_user.name = settings.preferred_name

    if "notification_preferences" in data:
        settings.set_notification_preferences(data["notification_preferences"])

    db.session.commit()
    return success_response(data={
        "user": g.current_user.to_dict(),
        "settings": settings.to_dict()
    }, message="Settings saved successfully")

@settings_bp.route("/account", methods=["DELETE"])
@jwt_required
def delete_account():
    user = g.current_user
    db.session.delete(user)
    db.session.commit()
    return success_response(message="Account and all data deleted successfully")
