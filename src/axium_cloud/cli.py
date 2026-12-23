"""CLI entrypoint for `axium-cloud` service and Grok self-healing runner."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

from simheal.benchmarks import load_benchmark_suite
from simheal.compilers.mjcf_compiler import compile_to_mjcf
from simheal.loop import make_reference_policy, run_self_healing_loop
from simheal.oracle.verifier import SceneVerifier
from simheal.scene_graph import SceneSpec

from axium_cloud.grok_policy import GrokUsageLedger, make_grok_patch_policy


def _cmd_serve(args: argparse.Namespace) -> int:
    import uvicorn

    uvicorn.run(
        "axium_cloud.server:app",
        host=args.host,
        port=args.port,
        reload=args.reload,
    )
    return 0


def _cmd_verify(args: argparse.Namespace) -> int:
    suite = load_benchmark_suite()
    if args.target in suite:
        scene = suite[args.target].broken_scene
    else:
        scene = SceneSpec.load_json(args.target)

    report, compiled = SceneVerifier().verify(scene)
    sha = hashlib.sha256(compiled.xml.encode("utf-8")).hexdigest()[:10]
    if args.json:
        payload = report.to_dict()
        payload["mjcf_sha256"] = sha
        print(json.dumps(payload, indent=2))
    else:
        print(f"Scene: {scene.name} | MJCF sha256: {sha}")
        print(report.format_agent_feedback())
    return 0 if report.passed else 2


def _cmd_heal(args: argparse.Namespace) -> int:
    suite = load_benchmark_suite()
    task_ids = list(suite.keys()) if args.all_tasks else [args.task]
    ledger = GrokUsageLedger()

    runs = []
    for tid in task_ids:
        if tid not in suite:
            raise KeyError(f"Unknown task '{tid}'. Available: {list(suite.keys())}")
        task = suite[tid]
        policy = (
            make_reference_policy(task.reference_patches)
            if args.mode == "reference"
            else make_grok_patch_policy(
                model_name=args.model,
                ledger=ledger,
                ortho_dir=args.ortho_dir,
            )
        )
        res = run_self_healing_loop(
            initial_scene=task.broken_scene,
            policy=policy,
            max_iterations=args.max_iters,
        )
        sha = hashlib.sha256(compile_to_mjcf(res.final_scene).xml.encode("utf-8")).hexdigest()[:10]
        row = res.to_dict()
        row["final_mjcf_sha256"] = sha
        runs.append(row)

    if args.json:
        print(
            json.dumps(
                {
                    "mode": args.mode,
                    "model": args.model if args.mode == "grok" else "reference",
                    "usage": ledger.to_dict(),
                    "runs": runs,
                },
                indent=2,
            )
        )
    else:
        label = f"xAI {args.model}" if args.mode == "grok" else "deterministic-reference"
        print(f"axium-cloud heal — Headless MuJoCo 4-Stage Oracle ({label})")
        print("-" * 78)
        for r in runs:
            status = "PASS" if r["converged"] else "FAIL"
            print(
                f"[{status}] {r['scene_name']:<20} | "
                f"score: {r['initial_score']:.2f} -> {r['final_score']:.2f} "
                f"({r['iterations_used']} steps) | mjcf:{r['final_mjcf_sha256']}"
            )
        print("-" * 78)
        if args.mode == "grok":
            u = ledger.to_dict()
            print(f"Grok API usage: {u['api_calls']} calls, {u['total_tokens']} total tokens")
    return 0 if all(r["converged"] for r in runs) else 1


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="axium-cloud",
        description="Axium Spatial FastAPI verification server & xAI Grok self-healing CLI",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_serve = sub.add_parser("serve", help="Start the FastAPI verification & self-healing HTTP server")
    p_serve.add_argument("--host", type=str, default="127.0.0.1")
    p_serve.add_argument("--port", type=int, default=8000)
    p_serve.add_argument("--reload", action="store_true")
    p_serve.set_defaults(func=_cmd_serve)

    p_ver = sub.add_parser("verify", help="Run 4-stage headless MuJoCo verification on a task or SceneSpec JSON")
    p_ver.add_argument("target", type=str, help="Built-in task_id or path to *.scene.json")
    p_ver.add_argument("--json", action="store_true")
    p_ver.set_defaults(func=_cmd_verify)

    p_heal = sub.add_parser("heal", help="Run multi-step self-healing via xAI Grok API or reference policy")
    p_heal.add_argument("--task", type=str, default="articulated_cabinet")
    p_heal.add_argument("--all-tasks", action="store_true")
    p_heal.add_argument("--mode", choices=["grok", "reference"], default="grok")
    p_heal.add_argument("--model", type=str, default="grok-4.7")
    p_heal.add_argument("--max-iters", type=int, default=6)
    p_heal.add_argument("--ortho-dir", type=Path, default=None)
    p_heal.add_argument("--json", action="store_true")
    p_heal.set_defaults(func=_cmd_heal)

    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
