"""FastAPI HTTP verification, self-healing, and MJCF/Blender compilation service."""

from __future__ import annotations

import hashlib
import os
import time
from pathlib import Path
from typing import Any, Literal

import mujoco
import simheal
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from simheal.benchmarks import load_benchmark_suite
from simheal.compilers.blender_adapter import generate_blender_script
from simheal.compilers.mjcf_compiler import compile_to_mjcf
from simheal.loop import make_reference_policy, run_self_healing_loop
from simheal.oracle.verifier import SceneVerifier
from simheal.scene_graph import SceneSpec

from axium_cloud import __version__
from axium_cloud.grok_policy import GrokUsageLedger, make_grok_patch_policy

REPO_ROOT = Path(__file__).resolve().parents[2]


class VerifyRequest(BaseModel):
    task_id: str | None = Field(default=None, description="Built-in benchmark task_id")
    scene: dict[str, Any] | None = Field(default=None, description="Custom parametric SceneSpec JSON")


class HealRequest(BaseModel):
    task_id: str | None = Field(default="articulated_cabinet", description="Built-in benchmark task_id")
    scene: dict[str, Any] | None = Field(default=None, description="Custom parametric SceneSpec JSON")
    mode: Literal["grok", "reference"] = Field(
        default="grok",
        description="Use 'grok' for live xAI Grok API calls or 'reference' for deterministic local patches",
    )
    model: str = Field(default="grok-4.7", description="xAI Grok model identifier")
    max_iterations: int = Field(default=6, ge=1, le=12)


class ExportRequest(BaseModel):
    task_id: str | None = Field(default=None, description="Built-in benchmark task_id")
    scene: dict[str, Any] | None = Field(default=None, description="Custom parametric SceneSpec JSON")
    repaired: bool = Field(default=True, description="Apply reference repair patches if using task_id")


def _resolve_scene(task_id: str | None, scene_dict: dict[str, Any] | None) -> SceneSpec:
    if scene_dict is not None:
        try:
            return SceneSpec.from_dict(scene_dict)
        except Exception as exc:
            raise HTTPException(status_code=422, detail=f"Invalid SceneSpec payload: {exc}") from exc
    if task_id:
        suite = load_benchmark_suite()
        if task_id not in suite:
            raise HTTPException(
                status_code=404,
                detail=f"Unknown task_id '{task_id}'. Available: {list(suite.keys())}",
            )
        return suite[task_id].broken_scene.clone()
    raise HTTPException(status_code=422, detail="Provide either 'task_id' or 'scene'.")


def create_app() -> FastAPI:
    app = FastAPI(
        title="Axium Spatial Cloud API",
        version=__version__,
        description="Headless MuJoCo + Blender bpy 4-stage verification and xAI Grok self-healing API.",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/v1/health")
    def health() -> dict[str, Any]:
        return {
            "status": "ok",
            "service": "axium-cloud",
            "version": __version__,
            "simheal_version": getattr(simheal, "__version__", "0.1.0"),
            "mujoco_version": mujoco.__version__,
            "grok_api_configured": bool(os.environ.get("XAI_API_KEY")),
        }

    @app.get("/v1/tasks")
    def list_tasks() -> dict[str, Any]:
        suite = load_benchmark_suite()
        verifier = SceneVerifier()
        items = []
        for tid, task in suite.items():
            rep, compiled = verifier.verify(task.broken_scene)
            items.append(
                {
                    "task_id": tid,
                    "title": task.title,
                    "failure_modes": task.failure_modes,
                    "initial_score": round(rep.composite_score, 4),
                    "initial_passed": rep.passed,
                    "mjcf_sha256": hashlib.sha256(compiled.xml.encode("utf-8")).hexdigest()[:12],
                }
            )
        return {"tasks": items}

    @app.post("/v1/verify")
    def verify_scene(req: VerifyRequest) -> dict[str, Any]:
        t0 = time.perf_counter()
        scene = _resolve_scene(req.task_id, req.scene)
        report, compiled = SceneVerifier().verify(scene)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return {
            "scene_name": scene.name,
            "passed": report.passed,
            "composite_score": round(report.composite_score, 4),
            "elapsed_ms": elapsed_ms,
            "mjcf_sha256": hashlib.sha256(compiled.xml.encode("utf-8")).hexdigest()[:12],
            "agent_feedback": report.format_agent_feedback(),
            "report": report.to_dict(),
        }

    @app.post("/v1/heal")
    def heal_scene(
        req: HealRequest,
        x_xai_api_key: str | None = Header(default=None),
    ) -> dict[str, Any]:
        t0 = time.perf_counter()
        suite = load_benchmark_suite()
        scene = _resolve_scene(req.task_id, req.scene)
        ledger = GrokUsageLedger()

        if req.mode == "reference":
            if req.task_id not in suite:
                raise HTTPException(
                    status_code=422,
                    detail="mode='reference' requires a built-in benchmark task_id.",
                )
            policy = make_reference_policy(suite[req.task_id].reference_patches)
            provider_label = "deterministic-reference"
        else:
            try:
                policy = make_grok_patch_policy(
                    model_name=req.model,
                    api_key=x_xai_api_key,
                    ledger=ledger,
                )
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc
            provider_label = f"xai:{req.model}"

        result = run_self_healing_loop(
            initial_scene=scene,
            policy=policy,
            max_iterations=req.max_iterations,
        )
        compiled = compile_to_mjcf(result.final_scene)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return {
            "provider": provider_label,
            "elapsed_ms": elapsed_ms,
            "mjcf_sha256": hashlib.sha256(compiled.xml.encode("utf-8")).hexdigest()[:12],
            "usage": ledger.to_dict(),
            "result": result.to_dict(),
            "repaired_scene": result.final_scene.to_dict(),
        }

    @app.post("/v1/export")
    def export_artifacts(req: ExportRequest) -> dict[str, Any]:
        suite = load_benchmark_suite()
        if req.scene is not None:
            scene = _resolve_scene(None, req.scene)
        elif req.task_id in suite:
            task = suite[req.task_id]
            if req.repaired:
                res = run_self_healing_loop(
                    task.broken_scene,
                    make_reference_policy(task.reference_patches),
                )
                scene = res.final_scene
            else:
                scene = task.broken_scene
        else:
            raise HTTPException(status_code=404, detail="Unknown task_id or missing scene payload.")

        mjcf = compile_to_mjcf(scene)
        bpy_script = generate_blender_script(
            scene,
            export_gltf_path=f"artifacts/{scene.name}.glb",
            diagnostic_render_dir="artifacts/renders",
        )
        return {
            "scene_name": scene.name,
            "mjcf_sha256": hashlib.sha256(mjcf.xml.encode("utf-8")).hexdigest()[:12],
            "mjcf_xml": mjcf.xml,
            "blender_bpy_script": bpy_script,
        }

    assets_dir = REPO_ROOT / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/", include_in_schema=False)
    def serve_index():
        index_file = REPO_ROOT / "index.html"
        if not index_file.is_file():
            raise HTTPException(status_code=404, detail="index.html not found")
        return FileResponse(str(index_file))

    @app.get("/privacy.html", include_in_schema=False)
    def serve_privacy():
        return FileResponse(str(REPO_ROOT / "privacy.html"))

    @app.get("/terms.html", include_in_schema=False)
    def serve_terms():
        return FileResponse(str(REPO_ROOT / "terms.html"))

    return app


app = create_app()
