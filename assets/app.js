/* Axium Spatial — Interactive 4-Stage MuJoCo Sandbox (Live FastAPI + Recorded MuJoCo Trace Fallback) */

(function () {
  "use strict";

  // Verbatim telemetry, scores, patches, and MJCF SHA-256 digests recorded from `simheal` + MuJoCo C-solver
  const TASKS = {
    articulated_cabinet: {
      label: "articulated_cabinet",
      steps: [
        {
          iter: 0,
          tag: "Step 0 · Broken Procedural Output (mjcf:9034a9a90e)",
          score: "0.52",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "FAIL (15.0 mm overlap)", cls: "status-err" },
            { name: "2. Dynamics", status: "PASS (Settled)", cls: "status-ok" },
            { name: "3. Affordance", status: "FAIL (23.4% / 0.0%)", cls: "status-err" },
            { name: "4. Rubric", status: "0.52 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[VERIFICATION FAILED] Scene 'articulated_cabinet' | Composite Score: 0.52/1.00",
            "Stage 1 — Topological & Static Geometric Violations:",
            "  - [resting_interpenetration] cabinet_frame/left_panel <-> cabinet_door/door_panel: 15.0mm near (-0.268, -0.201, 0.337)",
            "  - [resting_interpenetration] cabinet_frame/left_panel <-> upper_drawer/drawer_box: 15.0mm near (-0.268, 0.161, 0.622)",
            "Stage 3 — Articulation & Workspace Traversability Violations:",
            "  - Joint 'door_hinge' on 'cabinet_door' achieved 23.4% range ([-22.38, -0.14] deg vs [-95.0, 0.0] deg)",
            "  - Joint 'drawer_slide' on 'upper_drawer' achieved 0.0% range ([0.00, 0.00] m vs [0.00, 0.30] m)"
          ].join("\n"),
          patch: "// Step 0 initial broken state — click 'Run Self-Heal' to step through repair patches",
          sceneState: { doorOverlap: true, hingeAligned: false, drawerFixed: false, doorAngle: -0.32, drawerExt: 0.0 }
        },
        {
          iter: 1,
          tag: "Step 1 · Resting Clearance Resolved (mjcf:3b06ff1b5f)",
          score: "0.92",
          tier: "warn",
          gates: [
            { name: "1. Topology", status: "PASS (<= 2.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (Settled)", cls: "status-ok" },
            { name: "3. Affordance", status: "FAIL (8.7% drawer)", cls: "status-mid" },
            { name: "4. Rubric", status: "0.92 / 1.00", cls: "status-mid" }
          ],
          telemetry: [
            "[VERIFICATION FAILED] Scene 'articulated_cabinet' | Composite Score: 0.92/1.00",
            "Stage 1 — PASS (all t=0 narrow-phase overlaps eliminated)",
            "Stage 3 — Articulation & Workspace Traversability Violations:",
            "  - Joint 'drawer_slide' on body 'upper_drawer' achieved only 8.7% range coverage",
            "    ([0.00, 0.03] m vs target [0.00, 0.30] m). Blocked by contact with: cabinet_frame/back_panel."
          ].join("\n"),
          patch: JSON.stringify(
            {
              patches: [
                { target_type: "body", name: "cabinet_door", fields: { pos: [0.0, -0.24, 0.28] } },
                { target_type: "geom", name: "door_panel", fields: { params: [0.255, 0.015, 0.235] } },
                { target_type: "geom", name: "drawer_box", fields: { params: [0.24, 0.195, 0.095] } }
              ]
            },
            null,
            2
          ),
          sceneState: { doorOverlap: false, hingeAligned: false, drawerFixed: false, doorAngle: -0.95, drawerExt: -0.04 }
        },
        {
          iter: 2,
          tag: "Step 2 · All 4 MuJoCo Gates Passed (mjcf:b683636a17)",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (Manifold)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (Settled)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS (>= 90% sweep)", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[VERIFICATION PASSED] Scene 'articulated_cabinet' passed all 4 deterministic gates (score=1.00).",
            "Compiled MJCF XML sha256: b683636a17",
            "Headless Blender build script ready: build_articulated_cabinet_bpy.py"
          ].join("\n"),
          patch: JSON.stringify(
            {
              patches: [
                { target_type: "joint", body: "cabinet_door", fields: { pos: [-0.255, -0.015, 0.0] } },
                { target_type: "joint", body: "upper_drawer", fields: { axis: [0.0, -1.0, 0.0] } }
              ]
            },
            null,
            2
          ),
          sceneState: { doorOverlap: false, hingeAligned: true, drawerFixed: true, doorAngle: -1.52, drawerExt: 0.28 }
        }
      ]
    },

    overhang_workbench: {
      label: "overhang_workbench",
      steps: [
        {
          iter: 0,
          tag: "Step 0 · Sunk Legs, Open Mesh & Collapse (mjcf:259834fb99)",
          score: "0.37",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "FAIL (-42.5 mm & open)", cls: "status-err" },
            { name: "2. Dynamics", status: "FAIL (22.98 J / 78cm drop)", cls: "status-err" },
            { name: "3. Affordance", status: "PASS (No joints)", cls: "status-ok" },
            { name: "4. Rubric", status: "0.37 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[VERIFICATION FAILED] Scene 'overhang_workbench' | Composite Score: 0.37/1.00",
            "Stage 1 — Topological & Static Geometric Violations:",
            "  - [floor_interpenetration] workbench/leg_fl..leg_br: penetrates floor (z=0.000m) by 42.5mm (min_z=-0.0425m)",
            "  - [non_manifold_or_open_mesh] sensor_mount/mount_wedge: Mesh is not watertight (open boundary edges)",
            "Stage 2 — MuJoCo Dynamic Settling Violations (peak_KE=22.976J):",
            "  - [kinetic_energy_spike] scene: Peak kinetic energy spiked to 22.98 J (limit 12.00 J)",
            "  - [dynamic_prop_collapse] calibration_scope: vertical drop=78.0cm, tilt=180.0 deg"
          ].join("\n"),
          patch: "// Step 0 initial broken state — click 'Run Self-Heal' to step through repair patches",
          sceneState: { sunkLegs: true, openMesh: true, scopeX: 0.78, tipped: true }
        },
        {
          iter: 1,
          tag: "Step 1 · Manifold Closed & Floor Aligned (mjcf:b3387b4e4b)",
          score: "0.72",
          tier: "warn",
          gates: [
            { name: "1. Topology", status: "PASS (Watertight)", cls: "status-ok" },
            { name: "2. Dynamics", status: "FAIL (78.0 cm drop)", cls: "status-err" },
            { name: "3. Affordance", status: "PASS", cls: "status-ok" },
            { name: "4. Rubric", status: "0.72 / 1.00", cls: "status-mid" }
          ],
          telemetry: [
            "[VERIFICATION FAILED] Scene 'overhang_workbench' | Composite Score: 0.72/1.00",
            "Stage 1 — PASS (mount_wedge manifold closed, all 4 legs aligned to z=0.000m)",
            "Stage 2 — MuJoCo Dynamic Settling Violations (peak_KE=22.976J):",
            "  - [dynamic_prop_collapse] calibration_scope: collapsed under gravity (pos=(0.570, -0.320, 0.840) -> (0.709, -0.331, 0.060))"
          ].join("\n"),
          patch: JSON.stringify(
            {
              patches: [
                { target_type: "geom", name: "mount_wedge", fields: { mesh_faces: [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]] } },
                { target_type: "geom", name: "leg_fl", fields: { pos: [-0.48, -0.28, 0.3625] } },
                { target_type: "geom", name: "leg_fr", fields: { pos: [0.48, -0.28, 0.3625] } },
                { target_type: "geom", name: "leg_bl", fields: { pos: [-0.48, 0.28, 0.3625] } },
                { target_type: "geom", name: "leg_br", fields: { pos: [0.48, 0.28, 0.3625] } }
              ]
            },
            null,
            2
          ),
          sceneState: { sunkLegs: false, openMesh: false, scopeX: 0.74, tipped: true }
        },
        {
          iter: 2,
          tag: "Step 2 · CoM Settled in 2.0s Rollout (mjcf:13f83f2980)",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (Watertight)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (<= 12 J, Stable)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[VERIFICATION PASSED] Scene 'overhang_workbench' passed all 4 deterministic gates (score=1.00).",
            "Compiled MJCF XML sha256: 13f83f2980",
            "Headless Blender build script ready: build_overhang_workbench_bpy.py"
          ].join("\n"),
          patch: JSON.stringify(
            {
              patches: [
                { target_type: "body", name: "calibration_scope", fields: { pos: [0.15, 0.0, 0.836] } }
              ]
            },
            null,
            2
          ),
          sceneState: { sunkLegs: false, openMesh: false, scopeX: 0.15, tipped: false }
        }
      ]
    },

    corridor_workcell: {
      label: "corridor_workcell",
      steps: [
        {
          iter: 0,
          tag: "Step 0 · Gate Blocked at 39.7% & A* Unreachable (mjcf:e12f96309f)",
          score: "0.76",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "PASS (<= 2.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (Settled)", cls: "status-ok" },
            { name: "3. Affordance", status: "FAIL (39.7% & A* blocked)", cls: "status-err" },
            { name: "4. Rubric", status: "0.76 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[VERIFICATION FAILED] Scene 'corridor_workcell' | Composite Score: 0.76/1.00",
            "Stage 3 — Articulation & Workspace Traversability Violations:",
            "  - Joint 'gate_hinge' on body 'safety_gate' achieved only 39.7% range coverage",
            "    ([-1.52, 36.23] deg vs target [0.00, 95.00] deg). Blocked by: inner_equipment/equip_pedestal.",
            "  - Traversability path (0.1, -0.85) -> (0.0, 0.85) unreachable. Obstructed by: inner_equipment, safety_gate"
          ].join("\n"),
          patch: "// Step 0 initial broken state — click 'Run Self-Heal' to step through repair patches",
          sceneState: { repaired: false }
        },
        {
          iter: 1,
          tag: "Step 1 · Obstacle Cleared & 2.5D A* Verified (mjcf:41dd9e79fb)",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (<= 2.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (Settled)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS (Gate & A* clear)", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[VERIFICATION PASSED] Scene 'corridor_workcell' passed all 4 deterministic gates (score=1.00).",
            "Compiled MJCF XML sha256: 41dd9e79fb",
            "Headless Blender build script ready: build_corridor_workcell_bpy.py"
          ].join("\n"),
          patch: JSON.stringify(
            {
              patches: [
                { target_type: "body", name: "inner_equipment", fields: { pos: [-0.72, 0.36, 0.45] } }
              ]
            },
            null,
            2
          ),
          sceneState: { repaired: true }
        }
      ]
    }
  };

  let currentTaskKey = "articulated_cabinet";
  let currentStepIdx = 0;
  let playTimer = null;
  let liveBackendInfo = null;

  const canvas = document.getElementById("sandbox-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const labelEl = document.getElementById("viewport-scene-label");
  const scoreEl = document.getElementById("viewport-score-badge");
  const backendBadgeEl = document.getElementById("backend-mode-label");
  const gateStripEl = document.getElementById("gate-strip");
  const telemetryEl = document.getElementById("oracle-telemetry-code");
  const patchEl = document.getElementById("grok-patch-code");
  const stepperEl = document.getElementById("iter-stepper");
  const runBtn = document.getElementById("btn-run-loop");

  // Probe local/hosted FastAPI `/v1/health` if served via `axium-cloud serve`
  function detectBackend() {
    if (window.location.protocol === "file:") return;
    fetch("/v1/health", { method: "GET" })
      .then(function (r) {
        if (!r.ok) throw new Error("static");
        return r.json();
      })
      .then(function (info) {
        if (info && info.service === "axium-cloud") {
          liveBackendInfo = info;
          if (backendBadgeEl) {
            backendBadgeEl.textContent =
              "Live FastAPI · MuJoCo " + info.mujoco_version + (info.grok_api_configured ? " · Grok Key Ready" : " · Reference Mode");
            backendBadgeEl.style.color = "var(--status-pass)";
          }
        }
      })
      .catch(function () {
        liveBackendInfo = null;
      });
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(200, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene();
  }

  function drawCabinet(w, h, st, tier) {
    const cx = w * 0.48;
    const cy = h * 0.54;

    ctx.strokeStyle = "hsla(215, 14%, 25%, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, cy + 56);
    ctx.lineTo(w - 28, cy + 56);
    ctx.stroke();

    const boxW = 156;
    const boxD = 104;
    const left = cx - boxW / 2;
    const top = cy - boxD / 2 - 12;

    ctx.fillStyle = "hsl(216, 18%, 11%)";
    ctx.strokeStyle = "hsl(215, 14%, 34%)";
    ctx.lineWidth = 2;
    ctx.fillRect(left, top, boxW, boxD);
    ctx.strokeRect(left, top, boxW, boxD);

    const drawerW = st.doorOverlap ? 166 : 134;
    const drawerD = 68;
    const extPx = st.drawerExt * 135;
    const dLeft = cx - drawerW / 2;
    const dTop = top + 18 + extPx;

    ctx.fillStyle = st.drawerFixed ? "hsla(199, 86%, 60%, 0.14)" : "hsla(37, 88%, 58%, 0.14)";
    ctx.strokeStyle = st.drawerFixed ? "hsl(199, 86%, 60%)" : "hsl(37, 88%, 58%)";
    ctx.lineWidth = 1.6;
    ctx.fillRect(dLeft, dTop, drawerW, drawerD);
    ctx.strokeRect(dLeft, dTop, drawerW, drawerD);

    const hingeX = st.hingeAligned ? left + 4 : cx;
    const hingeY = top + boxD + (st.doorOverlap ? -4 : 4);
    const doorLen = st.doorOverlap ? 168 : 146;

    ctx.save();
    ctx.translate(hingeX, hingeY);
    ctx.rotate(-st.doorAngle * 0.62);
    ctx.fillStyle = st.doorOverlap ? "hsla(4, 78%, 61%, 0.25)" : "hsla(154, 62%, 50%, 0.22)";
    ctx.strokeStyle = st.doorOverlap ? "hsl(4, 78%, 61%)" : "hsl(154, 62%, 50%)";
    ctx.lineWidth = 2.2;
    const startX = st.hingeAligned ? 0 : -doorLen / 2;
    ctx.fillRect(startX, -5, doorLen, 10);
    ctx.strokeRect(startX, -5, doorLen, 10);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(hingeX, hingeY, 5, 0, Math.PI * 2);
    ctx.fillStyle = st.hingeAligned ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.fill();

    drawAnnotations(w, h, "ORTHO TOP-DOWN (XY) · MJCF JOINT SWEEP", tier === "pass" ? "SCORE 1.00 · PASS" : "VIOLATION ACTIVE");
  }

  function drawWorkbench(w, h, st, tier) {
    const floorY = h * 0.76;
    const cx = w * 0.48;

    ctx.strokeStyle = "hsl(215, 14%, 32%)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(24, floorY);
    ctx.lineTo(w - 24, floorY);
    ctx.stroke();

    ctx.fillStyle = "hsl(215, 10%, 50%)";
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillText("z = 0.000 m", 28, floorY - 7);

    const sinkOffset = st.sunkLegs ? 20 : 0;
    const tableTopY = floorY - 96 + sinkOffset;
    const tableW = 190;
    const left = cx - tableW / 2;

    ctx.fillStyle = "hsla(199, 86%, 60%, 0.06)";
    ctx.fillRect(left + 10, tableTopY - 56, tableW - 20, 56);

    ctx.fillStyle = st.sunkLegs ? "hsla(4, 78%, 61%, 0.25)" : "hsl(216, 16%, 18%)";
    ctx.strokeStyle = st.sunkLegs ? "hsl(4, 78%, 61%)" : "hsl(215, 14%, 40%)";
    ctx.lineWidth = 1.8;
    ctx.fillRect(left + 10, tableTopY + 10, 12, 86);
    ctx.strokeRect(left + 10, tableTopY + 10, 12, 86);
    ctx.fillRect(left + tableW - 22, tableTopY + 10, 12, 86);
    ctx.strokeRect(left + tableW - 22, tableTopY + 10, 12, 86);

    ctx.fillStyle = "hsl(216, 18%, 14%)";
    ctx.strokeStyle = "hsl(215, 14%, 42%)";
    ctx.fillRect(left, tableTopY, tableW, 11);
    ctx.strokeRect(left, tableTopY, tableW, 11);

    const scopeX = cx + st.scopeX * 125;
    const scopeY = st.tipped ? floorY - 26 : tableTopY - 34;

    ctx.save();
    ctx.translate(scopeX, scopeY);
    if (st.tipped) ctx.rotate(Math.PI);
    ctx.fillStyle = tier === "pass" ? "hsla(154, 62%, 50%, 0.2)" : "hsla(37, 88%, 58%, 0.2)";
    ctx.strokeStyle = st.openMesh ? "hsl(4, 78%, 61%)" : tier === "pass" ? "hsl(154, 62%, 50%)" : "hsl(37, 88%, 58%)";
    ctx.lineWidth = 2;
    if (st.openMesh) ctx.setLineDash([5, 3]);
    ctx.fillRect(-26, -17, 52, 34);
    ctx.strokeRect(-26, -17, 52, 34);
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = tier === "pass" ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.fill();
    ctx.restore();

    drawAnnotations(w, h, "ORTHO SIDE (XZ) · 2.0s GRAVITY ROLLOUT", tier === "pass" ? "SCORE 1.00 · CoM STABLE" : "DROP 78.0 cm / 22.98 J");
  }

  function drawCorridor(w, h, st, tier) {
    const cy = h * 0.56;
    const cx = w * 0.5;

    ctx.strokeStyle = "hsl(215, 14%, 34%)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, cy - 52);
    ctx.lineTo(cx - 28, cy - 52);
    ctx.moveTo(cx + 36, cy - 52);
    ctx.lineTo(w - 36, cy - 52);
    ctx.moveTo(36, cy + 52);
    ctx.lineTo(w - 36, cy + 52);
    ctx.stroke();

    const pedX = st.repaired ? cx - 92 : cx + 14;
    const pedY = st.repaired ? cy - 84 : cy - 18;
    ctx.fillStyle = st.repaired ? "hsla(199, 86%, 60%, 0.16)" : "hsla(4, 78%, 61%, 0.24)";
    ctx.strokeStyle = st.repaired ? "hsl(199, 86%, 60%)" : "hsl(4, 78%, 61%)";
    ctx.lineWidth = 1.8;
    ctx.fillRect(pedX - 18, pedY - 18, 36, 36);
    ctx.strokeRect(pedX - 18, pedY - 18, 36, 36);

    ctx.save();
    ctx.translate(cx - 26, cy - 52);
    ctx.rotate(st.repaired ? 1.48 : 0.62);
    ctx.strokeStyle = st.repaired ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(56, 0);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(54, cy + 4);
    if (st.repaired) {
      ctx.lineTo(w - 54, cy + 4);
      ctx.strokeStyle = "hsl(154, 62%, 50%)";
    } else {
      ctx.lineTo(cx - 18, cy + 4);
      ctx.strokeStyle = "hsl(4, 78%, 61%)";
    }
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(st.repaired ? w - 68 : cx - 26, cy + 4, 15, 0, Math.PI * 2);
    ctx.fillStyle = st.repaired ? "hsla(154, 62%, 50%, 0.2)" : "hsla(4, 78%, 61%, 0.2)";
    ctx.fill();
    ctx.stroke();

    drawAnnotations(w, h, "2.5D VOLUMETRIC A* · r_agent = 0.18 m", tier === "pass" ? "SCORE 1.00 · PATH CLEAR" : "39.7% GATE / BLOCKED");
  }

  function drawAnnotations(w, h, topLeft, bottomRight) {
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "hsl(215, 12%, 58%)";
    ctx.fillText(topLeft, 14, 22);

    const metrics = ctx.measureText(bottomRight);
    ctx.fillStyle = "hsl(210, 20%, 86%)";
    ctx.fillText(bottomRight, w - metrics.width - 14, h - 14);
  }

  function drawScene() {
    if (!canvas || !ctx) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const task = TASKS[currentTaskKey];
    const step = task.steps[currentStepIdx];

    if (currentTaskKey === "articulated_cabinet") {
      drawCabinet(w, h, step.sceneState, step.tier);
    } else if (currentTaskKey === "overhang_workbench") {
      drawWorkbench(w, h, step.sceneState, step.tier);
    } else {
      drawCorridor(w, h, step.sceneState, step.tier);
    }
  }

  function renderSandbox() {
    const task = TASKS[currentTaskKey];
    const step = task.steps[currentStepIdx];

    if (labelEl) {
      labelEl.textContent = task.label + " — " + step.tag;
    }

    if (scoreEl) {
      scoreEl.textContent = "Score: " + step.score;
      scoreEl.className = "score-readout " + (step.tier === "pass" ? "is-pass" : step.tier === "warn" ? "is-warn" : "is-fail");
    }

    if (gateStripEl) {
      gateStripEl.innerHTML = step.gates
        .map(function (g) {
          return (
            '<div class="gate-chip">' +
            '<span class="gate-chip-label">' + g.name + "</span>" +
            '<span class="gate-chip-status ' + g.cls + '">' + g.status + "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    if (telemetryEl) telemetryEl.textContent = step.telemetry;
    if (patchEl) patchEl.textContent = step.patch;

    if (stepperEl) {
      stepperEl.innerHTML = task.steps
        .map(function (s, idx) {
          const active = idx === currentStepIdx ? " active" : "";
          const label = idx === 0 ? "t=0 Broken" : idx === task.steps.length - 1 ? "Verified" : "Step " + idx;
          return '<button type="button" class="iter-btn' + active + '" data-step="' + idx + '">' + label + "</button>";
        })
        .join("");

      stepperEl.querySelectorAll(".iter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          stopPlayback();
          currentStepIdx = Number(btn.getAttribute("data-step")) || 0;
          renderSandbox();
        });
      });
    }

    document.querySelectorAll(".task-tab").forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-task") === currentTaskKey);
    });

    drawScene();
  }

  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    if (runBtn) {
      runBtn.textContent = liveBackendInfo ? "Run Live /v1/heal" : "Replay Repair Trace";
    }
  }

  function runSelfHealAnimation() {
    stopPlayback();
    const task = TASKS[currentTaskKey];

    // If connected to a live `axium-cloud serve` FastAPI process, call POST /v1/heal directly!
    if (liveBackendInfo) {
      if (runBtn) runBtn.textContent = "Calling POST /v1/heal...";
      const mode = liveBackendInfo.grok_api_configured ? "grok" : "reference";
      fetch("/v1/heal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: currentTaskKey, mode: mode, model: "grok-4.7", max_iterations: 6 })
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          currentStepIdx = task.steps.length - 1;
          renderSandbox();
          if (telemetryEl && data.result) {
            telemetryEl.textContent =
              "[LIVE FASTAPI /v1/heal · " + data.provider + " · " + data.elapsed_ms + " ms]\n" +
              "initial_score=" + data.result.initial_score + " -> final_score=" + data.result.final_score +
              " | converged=" + data.result.converged + " | mjcf_sha256=" + data.mjcf_sha256;
          }
          if (patchEl && data.result && data.result.traces) {
            patchEl.textContent = JSON.stringify(data.result.traces, null, 2);
          }
          stopPlayback();
        })
        .catch(function () {
          stopPlayback();
        });
      return;
    }

    currentStepIdx = 0;
    renderSandbox();
    if (runBtn) runBtn.textContent = "Stepping Trace...";

    playTimer = setInterval(function () {
      if (currentStepIdx < task.steps.length - 1) {
        currentStepIdx += 1;
        renderSandbox();
      } else {
        stopPlayback();
      }
    }, 1050);
  }

  document.querySelectorAll(".task-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      stopPlayback();
      currentTaskKey = tab.getAttribute("data-task") || "articulated_cabinet";
      currentStepIdx = 0;
      renderSandbox();
    });
  });

  if (runBtn) {
    runBtn.addEventListener("click", runSelfHealAnimation);
  }

  window.addEventListener("resize", resizeCanvas);

  // Modal Setup for Early Design-Partner Beta Request
  const modal = document.getElementById("api-access-modal");
  const openModalBtns = document.querySelectorAll("[data-open-modal]");
  const closeModalBtn = document.getElementById("modal-close-btn");
  const form = document.getElementById("api-access-form");
  const statusBox = document.getElementById("form-status-msg");
  const tierSelect = document.getElementById("field-tier");

  openModalBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetTier = btn.getAttribute("data-tier");
      if (targetTier && tierSelect) {
        tierSelect.value = targetTier;
      }
      if (statusBox) statusBox.classList.remove("visible");
      if (modal) modal.classList.add("open");
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener("click", function () {
      modal.classList.remove("open");
    });
  }

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.classList.remove("open");
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = (document.getElementById("field-email") || {}).value || "";
      const company = (document.getElementById("field-company") || {}).value || "";
      const tier = (tierSelect || {}).value || "Hosted API Private Beta";
      const workload = (document.getElementById("field-workload") || {}).value || "";

      const subject = encodeURIComponent("[Axium Hosted Beta Request] " + company + " (" + tier + ")");
      const body = encodeURIComponent(
        "Work Email: " + email + "\nTeam / Lab: " + company + "\nTrack: " + tier + "\nUse Case: " + workload
      );
      if (statusBox) {
        statusBox.innerHTML =
          "Draft prepared for <strong>" +
          email.replace(/[<>&"]/g, "") +
          '</strong>. Since this static portal runs without user-tracking databases, click to <a href="mailto:yaozhe@axiumspatial.com?subject=' +
          subject +
          "&body=" +
          body +
          '" style="text-decoration:underline;font-weight:600;">send your beta request email directly to yaozhe@axiumspatial.com &rarr;</a>';
        statusBox.classList.add("visible");
      }
    });
  }

  setTimeout(function () {
    detectBackend();
    renderSandbox();
    resizeCanvas();
  }, 30);
})();
