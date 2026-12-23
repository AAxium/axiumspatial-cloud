# Axium Spatial Cloud (`axium-cloud`)

[![Portal](https://img.shields.io/badge/Portal-cloud.axiumspatial.com-38bdf8.svg)](https://cloud.axiumspatial.com)
[![Engine](https://img.shields.io/badge/Kernel-AAxium%2Fsimheal-10b981.svg)](https://github.com/AAxium/simheal)
[![Inference](https://img.shields.io/badge/Reasoning-xAI_Grok_4.7-f59e0b.svg)](src/axium_cloud/grok_policy.py)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

**FastAPI HTTP Service, CLI & Web Inspector for Headless Blender-to-MuJoCo Verification and xAI Grok Self-Healing.**

`axium-cloud` wraps our open-core 4-stage physics verification library ([`simheal`](https://github.com/AAxium/simheal)) in a containerized **FastAPI** service and web inspector, connecting `Trimesh` + headless `MuJoCo` C-solver diagnostics directly to **xAI's Grok API (`grok-4.7`)** for multi-turn spatial self-repair.

---

## Architecture & Repository Layout

| Path | Description |
| :--- | :--- |
| [`src/axium_cloud/server.py`](src/axium_cloud/server.py) | FastAPI application serving `/v1/health`, `/v1/tasks`, `/v1/verify`, `/v1/heal`, `/v1/export`, and the interactive web UI |
| [`src/axium_cloud/grok_policy.py`](src/axium_cloud/grok_policy.py) | Native **xAI Grok API (`https://api.x.ai/v1`)** `PatchPolicy` supporting `grok-4.7`, orthographic PNG vision inputs, and token usage accounting |
| [`src/axium_cloud/cli.py`](src/axium_cloud/cli.py) | `axium-cloud` CLI (`serve`, `verify`, `heal`) |
| [`tests/test_cloud_server.py`](tests/test_cloud_server.py) | Automated `pytest` end-to-end suite verifying FastAPI endpoints against real headless `MuJoCo` rollouts |
| [`Dockerfile`](Dockerfile) | Container build with headless EGL/OSMesa `MuJoCo` support |
| [`index.html`](index.html) / [`assets/`](assets/) | Web portal & 2.5D repair trace inspector (connects live to FastAPI when served via `axium-cloud serve`, or replays recorded MuJoCo traces on static GitHub Pages) |

---

## Quickstart

### 1. Install & Run Automated Tests

```bash
git clone https://github.com/AAxium/axiumspatial-cloud.git
cd axiumspatial-cloud
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
pytest
```

### 2. Run CLI Verification & Multi-Step Self-Healing

```bash
# Deterministic offline self-healing verification across all 3 MuJoCo tasks
axium-cloud heal --all-tasks --mode reference

# Live multi-turn spatial repair powered by xAI Grok (grok-4.7)
export XAI_API_KEY="xai-..."
axium-cloud heal --task articulated_cabinet --mode grok --model grok-4.7
```

### 3. Launch the FastAPI Service & Live Web Inspector

```bash
export XAI_API_KEY="xai-..."   # optional; reference mode remains available without a key
axium-cloud serve --host 127.0.0.1 --port 8000
```

Test the HTTP endpoints directly:

```bash
curl -s http://127.0.0.1:8000/v1/health | jq
curl -s -X POST http://127.0.0.1:8000/v1/verify \
  -H "Content-Type: application/json" \
  -d '{"task_id": "articulated_cabinet"}' | jq
curl -s -X POST http://127.0.0.1:8000/v1/heal \
  -H "Content-Type: application/json" \
  -d '{"task_id": "overhang_workbench", "mode": "reference"}' | jq
```

---

## Project Status & Roadmap

- **Shipping in `v0.1` (Apache-2.0)**: 4-stage `Trimesh` + `MuJoCo` verification oracle, FastAPI REST service, `grok-4.7` JSON patch & orthographic PNG loop, `MuJoCo MJCF (.xml)` and headless `Blender bpy` exporters.
- **In Progress (Hosted Private Beta & 6-Month Roadmap)**: Managed cloud worker queue for batch procedural scene synthesis, `OpenUSD` / `URDF` exporters, and hosted API key metering.

## Contact

- **Website**: [https://axiumspatial.com](https://axiumspatial.com)
- **Email**: [yaozhe@axiumspatial.com](mailto:yaozhe@axiumspatial.com)
