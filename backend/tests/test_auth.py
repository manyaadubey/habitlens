def test_register_success(client):
    res = client.post("/api/auth/register", json={
        "name": "Jane Doe",
        "email": "jane@example.com",
        "password": "securepassword",
        "confirm_password": "securepassword"
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    assert "token" in data["data"]
    assert data["data"]["user"]["email"] == "jane@example.com"

def test_register_invalid_email(client):
    res = client.post("/api/auth/register", json={
        "name": "Jane Doe",
        "email": "invalid-email-address",
        "password": "securepassword",
    })
    assert res.status_code == 400
    assert "valid email" in res.get_json()["message"]

def test_register_short_password(client):
    res = client.post("/api/auth/register", json={
        "name": "Jane Doe",
        "email": "jane2@example.com",
        "password": "123",
    })
    assert res.status_code == 400
    assert "at least 6 characters" in res.get_json()["message"]

def test_login_success(client):
    client.post("/api/auth/register", json={
        "name": "Alex Smith",
        "email": "alex@example.com",
        "password": "mypassword123",
        "confirm_password": "mypassword123"
    })
    res = client.post("/api/auth/login", json={
        "email": "alex@example.com",
        "password": "mypassword123"
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "token" in data["data"]

def test_login_wrong_password(client):
    client.post("/api/auth/register", json={
        "name": "Alex Smith",
        "email": "alex@example.com",
        "password": "mypassword123",
    })
    res = client.post("/api/auth/login", json={
        "email": "alex@example.com",
        "password": "wrongpassword"
    })
    assert res.status_code == 401

def test_protected_endpoint_without_token(client):
    res = client.get("/api/auth/me")
    assert res.status_code == 401

def test_protected_endpoint_with_token(client, auth_headers):
    res = client.get("/api/auth/me", headers=auth_headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data["data"]["user"]["email"] == "test@example.com"
