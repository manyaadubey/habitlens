import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "habitlens-default-secret-key")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "habitlens-jwt-secret-key")
    JWT_EXPIRATION_DELTA = timedelta(days=7)
    
    # Database
    db_path = os.path.join(BASE_DIR, "habitlens.db")
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", f"sqlite:///{db_path}")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # CORS
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173").split(",")
    ]

    # Optional AI Config
    AI_API_KEY = os.getenv("AI_API_KEY", "")
    AI_API_ENDPOINT = os.getenv("AI_API_ENDPOINT", "")

class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_SECRET_KEY = "test-jwt-secret-habitlens-development-32chars"
