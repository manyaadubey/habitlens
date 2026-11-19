from flask import Flask, send_from_directory
import os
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
    # Determine static folder path (frontend build output)
    static_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static')
    app = Flask(__name__, static_folder=static_folder, static_url_path='')
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    cors.init_app(app, resources={r"/api/*": {
        "origins": app.config.get("CORS_ORIGINS", "*"),
        "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization", "Accept"],
        "supports_credentials": True,
    }})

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

    # Serve React frontend - catch-all for non-API routes
    @app.route('/')
    def serve_index():
        return send_from_directory(app.static_folder, 'index.html')

    @app.route('/<path:path>')
    def serve_frontend(path=''):
        # Never intercept API routes - let blueprints handle them
        if path.startswith('api/'):
            return {"error": "Not found"}, 404
        # If the path matches a static file, serve it
        if path and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)
        # Otherwise serve index.html (React Router handles client-side routing)
        return send_from_directory(app.static_folder, 'index.html')

    # Ensure tables exist
    with app.app_context():
        db.create_all()

    return app
