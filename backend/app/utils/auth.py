import jwt
from functools import wraps
from datetime import datetime, timezone
from flask import request, current_app, g
from app.extensions import db
from app.models.user import User
from app.utils.responses import error_response

def generate_token(user_id: int) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + current_app.config["JWT_EXPIRATION_DELTA"],
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, current_app.config["JWT_SECRET_KEY"], algorithm="HS256")

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, current_app.config["JWT_SECRET_KEY"], algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def jwt_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        token = None
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return error_response("Authentication token is required", 401)

        payload = decode_token(token)
        if not payload:
            return error_response("Token is invalid or expired", 401)

        user_id = payload.get("user_id")
        user = db.session.get(User, user_id)
        if not user:
            return error_response("User not found or disabled", 401)

        # Store authenticated user in Flask g
        g.current_user = user
        return f(*args, **kwargs)

    return decorated
