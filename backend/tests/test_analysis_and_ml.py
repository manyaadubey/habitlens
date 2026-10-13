def test_demo_seeding_and_pattern_detection(client, auth_headers):
    # 1. Seed realistic demo data
    seed_res = client.post("/api/demo/seed", headers=auth_headers)
    assert seed_res.status_code == 200
    assert seed_res.get_json()["data"]["habits_created"] >= 3

    # 2. Check dashboard metrics are populated with genuine values
    dash_res = client.get("/api/dashboard", headers=auth_headers)
    assert dash_res.status_code == 200
    dash_data = dash_res.get_json()["data"]
    assert dash_data["total_active_habits"] >= 3
    assert dash_data["overall_completion_rate"] > 0
    assert len(dash_data["weekly_performance"]) == 7

    # 3. Check pattern detection and insights
    insights_res = client.get("/api/insights", headers=auth_headers)
    assert insights_res.status_code == 200
    insights_data = insights_res.get_json()["data"]
    assert insights_data["sufficient_data"] is True
    assert len(insights_data["insights"]) > 0

    # 4. Check recommendation engine output
    recs_res = client.get("/api/recommendations", headers=auth_headers)
    assert recs_res.status_code == 200
    recs_list = recs_res.get_json()["data"]
    assert len(recs_list) > 0
    first_rec = recs_list[0]
    assert "suggested_action" in first_rec

    # Test updating recommendation status to helpful
    rec_id = first_rec["id"]
    put_rec = client.put(f"/api/recommendations/{rec_id}", headers=auth_headers, json={"status": "helpful"})
    assert put_rec.status_code == 200
    assert put_rec.get_json()["data"]["status"] == "helpful"

    # 5. Check Risk Assessment
    habits = client.get("/api/habits", headers=auth_headers).get_json()["data"]
    habit_id = habits[0]["id"]
    risk_res = client.post(f"/api/risk/assess/{habit_id}", headers=auth_headers, json={
        "sleep_duration": 5.0,
        "energy_rating": 3
    })
    assert risk_res.status_code == 200
    risk_data = risk_res.get_json()["data"]
    assert "baseline_assessment" in risk_data
    assert "suggested_mitigation" in risk_data
    assert risk_data["baseline_assessment"]["risk_category"] in ["Low", "Medium", "High"]

    # 6. Check ML model status
    ml_res = client.get("/api/risk/ml-model", headers=auth_headers)
    assert ml_res.status_code == 200
    ml_data = ml_res.get_json()["data"]
    # With 28 days * 3-4 habits, we should have >20 samples
    if ml_data.get("available"):
        assert "metrics" in ml_data
        assert "accuracy" in ml_data["metrics"]

    # 7. Clear demo data
    clear_res = client.post("/api/demo/clear", headers=auth_headers)
    assert clear_res.status_code == 200
    after_clear_habits = client.get("/api/habits", headers=auth_headers).get_json()["data"]
    assert len(after_clear_habits) == 0

def test_risk_scoring_empty_data(client, auth_headers):
    # Create single habit with 0 logs
    h_res = client.post("/api/habits", headers=auth_headers, json={"name": "New Habit"})
    habit_id = h_res.get_json()["data"]["id"]

    risk_res = client.get(f"/api/risk/assess/{habit_id}", headers=auth_headers)
    assert risk_res.status_code == 200
    data = risk_res.get_json()["data"]
    # Transparently labels heuristic assessment
    assert data["baseline_assessment"]["assessment_type"] == "heuristic"
    assert "Insufficient History" in data["baseline_assessment"]["confidence"]
