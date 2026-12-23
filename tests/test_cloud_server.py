"""End-to-end tests for the Axium Cloud FastAPI verification and self-healing server."""

from __future__ import annotations

from fastapi.testclient import TestClient

from axium_cloud.server import create_app

client = TestClient(create_app())


def test_health_endpoint() -> None:
    resp = client.get("/v1/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["service"] == "axium-cloud"
    assert "mujoco_version" in body


def test_list_tasks_endpoint() -> None:
    resp = client.get("/v1/tasks")
    assert resp.status_code == 200
    tasks = resp.json()["tasks"]
    ids = {t["task_id"] for t in tasks}
    assert {"articulated_cabinet", "overhang_workbench", "corridor_workcell"} <= ids
    for t in tasks:
        assert t["initial_passed"] is False
        assert 0.0 < t["initial_score"] < 1.0


def test_verify_broken_scene_endpoint() -> None:
    resp = client.post("/v1/verify", json={"task_id": "articulated_cabinet"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["passed"] is False
    assert abs(data["composite_score"] - 0.5176) < 0.02
    assert "resting_interpenetration" in data["agent_feedback"]


def test_heal_reference_and_reverify() -> None:
    heal_resp = client.post(
        "/v1/heal",
        json={"task_id": "overhang_workbench", "mode": "reference", "max_iterations": 6},
    )
    assert heal_resp.status_code == 200
    payload = heal_resp.json()
    assert payload["result"]["converged"] is True
    assert payload["result"]["final_score"] == 1.0

    # Re-verify the repaired SceneSpec via POST /v1/verify
    verify_resp = client.post("/v1/verify", json={"scene": payload["repaired_scene"]})
    assert verify_resp.status_code == 200
    assert verify_resp.json()["passed"] is True
    assert verify_resp.json()["composite_score"] == 1.0


def test_heal_grok_mode_requires_api_key(monkeypatch) -> None:
    monkeypatch.delenv("XAI_API_KEY", raising=False)
    resp = client.post("/v1/heal", json={"task_id": "corridor_workcell", "mode": "grok"})
    assert resp.status_code == 400
    assert "XAI_API_KEY" in resp.json()["detail"]


def test_export_mjcf_and_blender_script() -> None:
    resp = client.post("/v1/export", json={"task_id": "corridor_workcell", "repaired": True})
    assert resp.status_code == 200
    data = resp.json()
    assert "<mujoco" in data["mjcf_xml"]
    assert "import bpy" in data["blender_bpy_script"]


def test_web_portal_served() -> None:
    for path in ("/", "/privacy.html", "/terms.html"):
        resp = client.get(path)
        assert resp.status_code == 200
        assert "Axium Spatial" in resp.text

