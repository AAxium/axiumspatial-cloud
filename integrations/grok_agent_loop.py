"""Axium Spatial Cloud — xAI Grok API (grok-4.7) Multi-Step Spatial Self-Healing Agent.

Connects the open-core `simheal` 4-stage headless Blender/MuJoCo verification oracle
directly to xAI's Grok API (`https://api.x.ai/v1`) for closed-loop 3D geometric and
kinematic repair, with optional multimodal orthographic diagnostic image input.

Prerequisites:
    pip install simheal openai
    export XAI_API_KEY="xai-..."

Usage:
    # Single benchmark task with grok-4.7
    python integrations/grok_agent_loop.py --model grok-4.7 --task articulated_cabinet

    # Full benchmark suite with token usage accounting
    python integrations/grok_agent_loop.py --model grok-4.7 --all-tasks --max-iters 6

    # Attach headless Blender orthographic diagnostic PNGs for multimodal inspection
    python integrations/grok_agent_loop.py --model grok-4.7 --task overhang_workbench --ortho-dir ./artifacts/ortho
"""

from __future__ import annotations

import argparse
import base64
import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from simheal.benchmarks import load_benchmark_suite
from simheal.loop import make_reference_policy, run_self_healing_loop
from simheal.oracle.verifier import VerificationReport
from simheal.scene_graph import SceneSpec

XAI_BASE_URL = "https://api.x.ai/v1"

SYSTEM_PROMPT = """You are Axium Spatial's 3D physical systems self-healing agent powered by Grok.
Given a parametric 3D SceneSpec JSON, deterministic failure telemetry from a 4-stage
Trimesh + Headless MuJoCo C-solver verification oracle, and optional orthographic diagnostic
renders, emit a strict JSON object with key "patches" containing declarative repair operations:
  - {"target_type": "body", "name": "<body_name>", "fields": {"pos": [x, y, z], "euler_deg": [rx, ry, rz]}}
  - {"target_type": "geom", "name": "<geom_name>", "fields": {"pos": [x, y, z], "params": [p0, p1, p2], "mesh_faces": [...]}}
  - {"target_type": "joint", "body": "<body_name>", "fields": {"pos": [x, y, z], "axis": [ax, ay, az], "range_limits": [lo, hi], "open_target": val}}

Global spatial invariants:
1. Resting narrow-phase penetration (`mj_geomDistance`) must be <= 2.0 mm across all floor and body pairs.
2. Free-body props must settle under a 2.0s gravity + lateral perturbation rollout without tipping (> 18 deg) or dropping (> 4.5 cm).
3. Hinges and prismatic sliders must achieve >= 90% actuation range coverage while preserving 2.5D A* mobile-agent corridor clearance.
Return valid JSON only.
"""


@dataclass
class GrokUsageLedger:
    """Tracks token consumption across multi-turn spatial self-healing trajectories."""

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
    ledger: GrokUsageLedger | None = None,
    ortho_dir: Path | None = None,
    temperature: float = 0.1,
):
    """Build a `simheal.loop.PatchPolicy` backed by xAI's Grok API."""
    from openai import OpenAI

    api_key = os.environ.get("XAI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "Missing XAI_API_KEY environment variable. "
            "Export your xAI team API key (`export XAI_API_KEY='xai-...'`) or pass --dry-run-reference."
        )

    client = OpenAI(
        api_key=api_key,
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


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Run Axium Spatial's 3D physics self-healing loop powered by xAI Grok API"
    )
    parser.add_argument("--model", type=str, default="grok-4.7", help="xAI Grok model identifier")
    parser.add_argument("--task", type=str, default="articulated_cabinet", help="Benchmark task ID")
    parser.add_argument("--all-tasks", action="store_true", help="Evaluate all benchmark tasks in suite")
    parser.add_argument("--max-iters", type=int, default=6, help="Maximum self-healing turns per scene")
    parser.add_argument(
        "--ortho-dir",
        type=Path,
        default=None,
        help="Optional directory containing headless Blender orthographic diagnostic PNGs",
    )
    parser.add_argument(
        "--dry-run-reference",
        action="store_true",
        help="Run deterministic reference patches offline without calling api.x.ai",
    )
    args = parser.parse_args()

    suite = load_benchmark_suite()
    task_keys = list(suite.keys()) if args.all_tasks else [args.task]
    ledger = GrokUsageLedger()

    results_summary: list[dict[str, Any]] = []
    for key in task_keys:
        if key not in suite:
            raise KeyError(f"Unknown task '{key}'. Available tasks: {list(suite.keys())}")
        task = suite[key]
        policy = (
            make_reference_policy(task.reference_patches)
            if args.dry_run_reference
            else make_grok_patch_policy(
                model_name=args.model,
                ledger=ledger,
                ortho_dir=args.ortho_dir,
            )
        )
        run_res = run_self_healing_loop(
            initial_scene=task.broken_scene,
            policy=policy,
            max_iterations=args.max_iters,
        )
        results_summary.append(run_res.to_dict())

    output = {
        "platform": "Axium Spatial Cloud",
        "provider": "xAI Grok API (https://api.x.ai/v1)" if not args.dry_run_reference else "offline-reference",
        "model": args.model if not args.dry_run_reference else "reference-schedule",
        "usage": ledger.to_dict(),
        "runs": results_summary,
    }
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
