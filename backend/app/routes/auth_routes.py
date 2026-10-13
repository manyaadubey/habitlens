from flask import Blueprint, request, g
from app.extensions import db
from app.models.user import User
from app.models.user_settings import UserSettings
from app.utils.auth import generate_token, jwt_required
from app.utils.responses import success_response, error_response
from app.utils.validators import validate_email, validate_password

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    confirm_password = data.get("confirm_password") or ""
    timezone = data.get("timezone", "UTC")

    if not name:
        return error_response("Full name is required", 400)
    if not validate_email(email):
        return error_response("Please enter a valid email address", 400)
    
    valid_pass, msg = validate_password(password)
    if not valid_pass:
        return error_response(msg, 400)

    if confirm_password and password != confirm_password:
        return error_response("Passwords do not match", 400)

    if User.query.filter_by(email=email).first():
        return error_response("An account with this email already exists", 409)

    user = User(name=name, email=email, timezone=timezone)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    # Create default settings
    settings = UserSettings(user_id=user.id, timezone=timezone, preferred_name=name)
    db.session.add(settings)
    db.session.commit()

    token = generate_token(user.id)
    return success_response(
        data={"user": user.to_dict(), "token": token},
        message="Account created successfully",
        status_code=201
    )

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return error_response("Email and password are required", 400)

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return error_response("Invalid email or password", 401)

    token = generate_token(user.id)
    return success_response(
        data={"user": user.to_dict(), "token": token},
        message="Login successful"
    )

@auth_bp.route("/me", methods=["GET"])
@jwt_required
def get_current_user():
    return success_response(data={"user": g.current_user.to_dict()})

@auth_bp.route("/logout", methods=["POST"])
@jwt_required
def logout():
    # Stateless JWT - client clears token
    return success_response(message="Logged out successfully")

@auth_bp.route("/change-password", methods=["POST"])
@jwt_required
def change_password():
    data = request.get_json() or {}
    old_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not g.current_user.check_password(old_password):
        return error_response("Incorrect current password", 400)

    valid_pass, msg = validate_password(new_password)
    if not valid_pass:
        return error_response(msg, 400)

    g.current_user.set_password(new_password)
    db.session.commit()
    return success_response(message="Password updated successfully")
