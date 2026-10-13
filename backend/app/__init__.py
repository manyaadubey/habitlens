from flask import Flask
from app.config import Config
from app.extensions import db, cors
from app.routes import (
    auth_bp,
    habit_bp,
    tracking_bp,
    failure_bp,
    dashboard_bp,
    analytics_bp,
    insights_bp,
    recommendation_bp,
    risk_bp,
    settings_bp,
    demo_bp,
)

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", "*")}})

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(habit_bp)
    app.register_blueprint(tracking_bp)
    app.register_blueprint(failure_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(insights_bp)
    app.register_blueprint(recommendation_bp)
    app.register_blueprint(risk_bp)
    app.register_blueprint(settings_bp)
    app.register_blueprint(demo_bp)

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return {
            "status": "healthy",
            "app": "HabitLens",
            "version": "1.0.0",
            "message": "Intelligent Habit Failure Analysis API is running"
        }, 200

    # Ensure tables exist
    with app.app_context():
        db.create_all()

    return app
