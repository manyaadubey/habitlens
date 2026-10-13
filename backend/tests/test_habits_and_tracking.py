from datetime import date, timedelta

def test_habit_crud_and_isolation(client, auth_headers, second_user_headers):
    # 1. Create habit as User 1
    create_res = client.post("/api/habits", headers=auth_headers, json={
        "name": "DSA Practice",
        "description": "Solve LeetCode",
        "category": "Study",
        "frequency": "daily",
        "target_duration": 45,
        "preferred_time": "morning",
    })
    assert create_res.status_code == 201
    habit_id = create_res.get_json()["data"]["id"]

    # 2. User 1 gets list
    list_res = client.get("/api/habits", headers=auth_headers)
    assert list_res.status_code == 200
    assert len(list_res.get_json()["data"]) == 1

    # 3. User 2 cannot see User 1's habit (Data Isolation)
    user2_list = client.get("/api/habits", headers=second_user_headers)
    assert len(user2_list.get_json()["data"]) == 0

    user2_detail = client.get(f"/api/habits/{habit_id}", headers=second_user_headers)
    assert user2_detail.status_code == 404

    # 4. User 1 edits habit
    edit_res = client.put(f"/api/habits/{habit_id}", headers=auth_headers, json={
        "name": "Advanced DSA Practice",
        "target_duration": 60
    })
    assert edit_res.status_code == 200
    assert edit_res.get_json()["data"]["name"] == "Advanced DSA Practice"
    assert edit_res.get_json()["data"]["target_duration"] == 60

def test_daily_tracking_and_duplicate_prevention(client, auth_headers):
    # Create habit
    h_res = client.post("/api/habits", headers=auth_headers, json={"name": "Morning Run"})
    habit_id = h_res.get_json()["data"]["id"]
    today_str = date.today().isoformat()

    # Log completion
    log_res = client.post(f"/api/habits/{habit_id}/logs", headers=auth_headers, json={
        "log_date": today_str,
        "status": "completed",
        "actual_duration": 30,
        "notes": "Felt great"
    })
    assert log_res.status_code == 200
    log_id = log_res.get_json()["data"]["id"]

    # Log again for same date (prevent duplicate, update existing)
    second_log_res = client.post(f"/api/habits/{habit_id}/logs", headers=auth_headers, json={
        "log_date": today_str,
        "status": "partially_completed",
        "actual_duration": 15,
        "notes": "Corrected entry"
    })
    assert second_log_res.status_code == 200
    assert second_log_res.get_json()["data"]["id"] == log_id
    assert second_log_res.get_json()["data"]["status"] == "partially_completed"

    # Confirm only 1 log exists
    all_logs = client.get(f"/api/habits/{habit_id}/logs", headers=auth_headers).get_json()["data"]
    assert len(all_logs) == 1

def test_failure_logging_with_context(client, auth_headers):
    h_res = client.post("/api/habits", headers=auth_headers, json={"name": "Evening Study"})
    habit_id = h_res.get_json()["data"]["id"]
    yesterday_str = (date.today() - timedelta(days=1)).isoformat()

    # Log failure with rich context
    log_res = client.post(f"/api/habits/{habit_id}/logs", headers=auth_headers, json={
        "log_date": yesterday_str,
        "status": "failed",
        "notes": "Could not concentrate",
        "failure_details": {
            "reason": "Distraction",
            "sleep_duration": 5.5,
            "energy_rating": 3,
            "mood_rating": 4,
            "workload_rating": 8,
            "time_of_day": "evening",
            "screen_time": 6.0,
            "notes": "Too many phone notifications"
        }
    })
    assert log_res.status_code == 200
    log_data = log_res.get_json()["data"]
    assert log_data["failure_details"]["reason"] == "Distraction"
    assert log_data["failure_details"]["sleep_duration"] == 5.5
    assert log_data["failure_details"]["energy_rating"] == 3
