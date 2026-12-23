# Axium Spatial — Cloud Platform & Web Portal

[![Website](https://img.shields.io/badge/Platform-axiumspatial.com-38bdf8.svg)](https://axiumspatial.com)
[![Open-Core](https://img.shields.io/badge/Open--Core-AAxium%2Fsimheal-10b981.svg)](https://github.com/AAxium/simheal)
[![Inference](https://img.shields.io/badge/Reasoning-xAI_Grok_4.7-f59e0b.svg)](integrations/grok_agent_loop.py)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

**Sim-Ready 3D Physics Compilation & Agentic Self-Healing Cloud for Embodied AI.**

Axium Spatial turns broken procedural 3D scenes and CAD assemblies into verified, deterministic `MuJoCo MJCF`, `OpenUSD`, and `.glb` robotics simulation environments. Built on our open-core 4-stage headless `Blender bpy` + `MuJoCo` verification engine ([`simheal`](https://github.com/AAxium/simheal)), **Axium Cloud** runs multi-turn **xAI Grok API (`grok-4.7`)** reasoning and multimodal vision loops to eliminate mesh non-manifoldness, resting narrow-phase interpenetration, overhang tip-overs, and articulated joint jamming at batch scale.

---

## Repository Contents

| Path | Purpose |
| :--- | :--- |
| [`index.html`](index.html) | Production **Axium Spatial** SaaS web portal featuring the interactive 2.5D physics self-healing sandbox, Grok cloud architecture, pricing tiers, and Cloud Beta API provisioning modal |
| [`assets/styles.css`](assets/styles.css) | Zero-dependency responsive design system optimized for instant GitHub Pages / edge CDN delivery |
| [`assets/app.js`](assets/app.js) | Real-time `<canvas>` orthographic scene schematic renderer, 4-stage `MuJoCo` gate inspector, and API access request workflow |
| [`integrations/grok_agent_loop.py`](integrations/grok_agent_loop.py) | Native **xAI Grok API (`https://api.x.ai/v1`)** closed-loop self-healing agent connecting `grok-4.7` (text + orthographic PNG vision) to `simheal` |
| [`privacy.html`](privacy.html) / [`terms.html`](terms.html) | Commercial SaaS Privacy Policy and Terms of Service for `axiumspatial.com` |
| [`CNAME`](CNAME) | Custom domain binding (`axiumspatial.com`) for GitHub Pages deployment |

---

## Quickstart: Run Spatial Self-Healing with xAI Grok (`grok-4.7`)

Install the open-core verification harness and the OpenAI-compatible xAI client:

```bash
pip install "git+https://github.com/AAxium/simheal.git" openai
export XAI_API_KEY="xai-..."
```

Run the closed-loop 4-stage `MuJoCo` self-healing loop powered by **`grok-4.7`**:

```bash
# Single articulated failure-mode task
python integrations/grok_agent_loop.py --model grok-4.7 --task articulated_cabinet

# Full suite with token consumption ledger
python integrations/grok_agent_loop.py --model grok-4.7 --all-tasks --max-iters 6
```

Offline verification smoke test (no API key required):

```bash
python integrations/grok_agent_loop.py --all-tasks --dry-run-reference
```

---

## Local Web Portal Preview

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

## Contact

- **Website**: [https://axiumspatial.com](https://axiumspatial.com)
- **Engineering & Partnerships**: [yaozhe@axiumspatial.com](mailto:yaozhe@axiumspatial.com)
