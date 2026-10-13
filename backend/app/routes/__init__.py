from app.routes.auth_routes import auth_bp
from app.routes.habit_routes import habit_bp
from app.routes.tracking_routes import tracking_bp
from app.routes.failure_routes import failure_bp
from app.routes.dashboard_routes import dashboard_bp
from app.routes.analytics_routes import analytics_bp
from app.routes.insights_routes import insights_bp
from app.routes.recommendation_routes import recommendation_bp
from app.routes.risk_routes import risk_bp
from app.routes.settings_routes import settings_bp
from app.routes.demo_routes import demo_bp

__all__ = [
    "auth_bp",
    "habit_bp",
    "tracking_bp",
    "failure_bp",
    "dashboard_bp",
    "analytics_bp",
    "insights_bp",
    "recommendation_bp",
    "risk_bp",
    "settings_bp",
    "demo_bp",
]
