import pytest
from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models.user import User

@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def runner(app):
    return app.test_cli_runner()

@pytest.fixture
def auth_headers(client):
    # Register and login a default user
    res = client.post("/api/auth/register", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "Password123!",
        "confirm_password": "Password123!"
    })
    token = res.get_json()["data"]["token"]
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
def second_user_headers(client):
    res = client.post("/api/auth/register", json={
        "name": "Second User",
        "email": "second@example.com",
        "password": "Password123!",
        "confirm_password": "Password123!"
    })
    token = res.get_json()["data"]["token"]
    return {"Authorization": f"Bearer {token}"}
