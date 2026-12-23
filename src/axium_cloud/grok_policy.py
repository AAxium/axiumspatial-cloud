"""xAI Grok API (https://api.x.ai/v1) spatial self-healing policy for simheal."""

from __future__ import annotations

import base64
import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from simheal.loop import PatchPolicy
from simheal.oracle.verifier import VerificationReport
from simheal.scene_graph import SceneSpec

XAI_BASE_URL = "https://api.x.ai/v1"

SYSTEM_PROMPT = """You are Axium Spatial's 3D physical systems repair agent powered by xAI Grok.
Given a parametric 3D SceneSpec JSON, deterministic failure telemetry from a 4-stage
Trimesh + Headless MuJoCo verification oracle, and optional orthographic diagnostic renders,
emit a strict JSON object with key "patches" containing declarative repair operations:
  - {"target_type": "body", "name": "<body_name>", "fields": {"pos": [x, y, z], "euler_deg": [rx, ry, rz]}}
  - {"target_type": "geom", "name": "<geom_name>", "fields": {"pos": [x, y, z], "params": [p0, p1, p2], "mesh_faces": [...]}}
  - {"target_type": "joint", "body": "<body_name>", "fields": {"pos": [x, y, z], "axis": [ax, ay, az], "range_limits": [lo, hi], "open_target": val}}

Preserve global spatial invariants:
1. Resting narrow-phase penetration (`mj_geomDistance`) <= 2.0 mm across floor and body pairs.
2. Dynamic free-body props settle under a 2.0s gravity + perturbation rollout without tipping (> 18 deg) or dropping (> 4.5 cm).
3. Articulated hinges and sliders achieve >= 90% range coverage while preserving 2.5D A* mobile-agent corridor clearance.
Return valid JSON only.
"""


@dataclass
class GrokUsageLedger:
    """Tracks xAI API calls and token consumption across multi-turn repair loops."""

    calls: int = 0
    prompt_tokens: int = 0
    completion_tokens: int = 0
    history_summaries: list[str] = field(default_factory=list)

    def record(self, usage: Any) -> None:
        self.calls += 1
        if usage is not None:
            self.prompt_tokens += int(getattr(usage, "prompt_tokens", 0) or 0)
            self.completion_tokens += int(getattr(usage, "completion_tokens", 0) or 0)

    def to_dict(self) -> dict[str, int]:
        return {
            "api_calls": self.calls,
            "prompt_tokens": self.prompt_tokens,
            "completion_tokens": self.completion_tokens,
            "total_tokens": self.prompt_tokens + self.completion_tokens,
        }


def _encode_png_data_url(image_path: Path) -> str:
    encoded = base64.b64encode(image_path.read_bytes()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def make_grok_patch_policy(
    model_name: str = "grok-4.7",
    api_key: str | None = None,
    ledger: GrokUsageLedger | None = None,
    ortho_dir: Path | None = None,
    temperature: float = 0.1,
) -> PatchPolicy:
    """Create a `simheal.loop.PatchPolicy` backed by xAI's Grok API."""
    from openai import OpenAI

    resolved_key = api_key or os.environ.get("XAI_API_KEY")
    if not resolved_key:
        raise ValueError(
            "Missing xAI API key. Set XAI_API_KEY environment variable, pass X-XAI-API-Key header, "
            "or use mode='reference' for deterministic local verification."
        )

    client = OpenAI(
        api_key=resolved_key,
        base_url=os.environ.get("XAI_BASE_URL", XAI_BASE_URL),
    )
    active_ledger = ledger if ledger is not None else GrokUsageLedger()

    def _policy(scene: SceneSpec, report: VerificationReport, step_idx: int) -> list[dict[str, Any]]:
        prior_context = ""
        if active_ledger.history_summaries:
            prior_context = (
                "#### Previous Repair Turns\n"
                + "\n".join(active_ledger.history_summaries[-3:])
                + "\n\n"
            )

        text_prompt = (
            f"### Self-Healing Turn {step_idx + 1}\n\n"
            f"{prior_context}"
            f"#### Current SceneSpec JSON (`{scene.name}`)\n```json\n{scene.to_json(indent=2)}\n```\n\n"
            f"#### 4-Stage MuJoCo + Trimesh Oracle Telemetry\n```\n{report.format_agent_feedback()}\n```"
        )

        user_content: str | list[dict[str, Any]] = text_prompt
        if ortho_dir is not None and ortho_dir.is_dir():
            png_files = sorted(ortho_dir.glob(f"*{scene.name}*.png"))[:2]
            if png_files:
                blocks: list[dict[str, Any]] = [{"type": "text", "text": text_prompt}]
                for img in png_files:
                    blocks.append(
                        {
                            "type": "image_url",
                            "image_url": {"url": _encode_png_data_url(img), "detail": "high"},
                        }
                    )
                user_content = blocks

        resp = client.chat.completions.create(
            model=model_name,
            temperature=temperature,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
        )

        active_ledger.record(getattr(resp, "usage", None))
        raw_content = resp.choices[0].message.content or "{}"
        payload = json.loads(raw_content)
        patches = list(payload.get("patches", []))

        active_ledger.history_summaries.append(
            f"- Turn {step_idx + 1}: composite_score={report.composite_score:.2f}, emitted {len(patches)} patch ops"
        )
        return patches

    return _policy
