/* Axium Spatial Cloud — Interactive 4-Stage Physics Self-Healing Sandbox & API Modal */

(function () {
  "use strict";

  const TASKS = {
    articulated_cabinet: {
      label: "articulated_cabinet.scene.json",
      steps: [
        {
          iter: 0,
          tag: "t = 0 · Initial Procedural Output",
          score: "0.52",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "FAIL (-18.4 mm)", cls: "status-err" },
            { name: "2. Dynamics", status: "WARN (8.9 J spike)", cls: "status-mid" },
            { name: "3. Affordance", status: "FAIL (34% sweep)", cls: "status-err" },
            { name: "4. Rubric", status: "0.52 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] mj_geomDistance('door_panel', 'cabinet_side_L') = -0.0184 m (limit <= 0.002 m)",
            "  witness_world: [0.295, -0.210, 0.440] | normal: [-1.0, 0.0, 0.0]",
            "[AFFORDANCE_GATE] joint 'door_hinge' stalled at -32.4 deg / -95.0 deg (34.1% range)",
            "  cause: hinge pivot centered at local [0, 0, 0] jams leaf edge into frame",
            "[AFFORDANCE_GATE] joint 'top_drawer_slide' axis [0, +1, 0] drives drawer into rear bulkhead"
          ].join("\n"),
          patch: "// Waiting for Grok-4.7 diagnostic reasoning turn...",
          sceneState: { doorOverlap: true, hingeAligned: false, drawerFixed: false, doorAngle: -0.32, drawerExt: -0.08 }
        },
        {
          iter: 1,
          tag: "Turn 1 · Grok-4.7 Kinematic Pivot Patch",
          score: "0.81",
          tier: "warn",
          gates: [
            { name: "1. Topology", status: "PASS (0.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (0.4 mJ)", cls: "status-ok" },
            { name: "3. Affordance", status: "WARN (68% drawer)", cls: "status-mid" },
            { name: "4. Rubric", status: "0.81 / 1.00", cls: "status-mid" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] PASS — all resting narrow-phase clearances >= 0.0015 m",
            "[AFFORDANCE_GATE] PASS — 'door_hinge' achieved -95.0 deg full sweep (100% coverage)",
            "[AFFORDANCE_GATE] WARN — 'top_drawer_slide' inverted to [0, -1, 0], stops at 0.204 m / 0.300 m",
            "  blocking_pair: ('drawer_front_lip', 'door_handle_ clearance_envelope')"
          ].join("\n"),
          patch: JSON.stringify(
            {
              model: "grok-4.7",
              patches: [
                { target_type: "geom", name: "door_panel", fields: { params: [0.286, 0.012, 0.38] } },
                { target_type: "joint", body: "door_leaf", fields: { pos: [-0.286, -0.012, 0.0], range_limits: [-95, 0] } },
                { target_type: "joint", body: "top_drawer", fields: { axis: [0, -1, 0] } }
              ]
            },
            null,
            2
          ),
          sceneState: { doorOverlap: false, hingeAligned: true, drawerFixed: false, doorAngle: -1.15, drawerExt: 0.17 }
        },
        {
          iter: 2,
          tag: "Turn 2 · Verified Sim-Ready MJCF & OpenUSD",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (Manifold)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (0.2 mJ)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS (100% sweep)", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] PASS — 2-manifold watertight meshes, max penetration 0.0000 m",
            "[DYNAMICS_GATE] PASS — 2.0s MuJoCo rollout settled (E_k = 1.9e-4 J, max tilt 0.04 deg)",
            "[AFFORDANCE_GATE] PASS — door_hinge 100% (-95 deg), top_drawer_slide 100% (0.30 m)",
            "[COMPILER] Exported deterministic MJCF + OpenUSD + GLB bundle (checksum sha256:9f41c8)"
          ].join("\n"),
          patch: JSON.stringify(
            {
              model: "grok-4.7",
              patches: [
                { target_type: "body", name: "top_drawer", fields: { pos: [0.0, -0.018, 0.64] } },
                { target_type: "joint", body: "top_drawer", fields: { range_limits: [0.0, 0.30], open_target: 0.30 } }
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
      label: "overhang_workbench.scene.json",
      steps: [
        {
          iter: 0,
          tag: "t = 0 · Open Mesh & Overhang Collapse",
          score: "0.37",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "FAIL (Non-manifold)", cls: "status-err" },
            { name: "2. Dynamics", status: "FAIL (Tip-over)", cls: "status-err" },
            { name: "3. Affordance", status: "PASS (Clear)", cls: "status-ok" },
            { name: "4. Rubric", status: "0.37 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] FAIL — geom 'oscilloscope_housing' open boundary edges = 4 (non-watertight)",
            "[TOPOLOGY_GATE] FAIL — 4 support legs sunk -42.5 mm below floor plane z = 0.000 m",
            "[DYNAMICS_GATE] FAIL — free-body 'precision_scope' CoM [0.54, 0.0, 0.84] outside tabletop",
            "  support polygon [-0.45, +0.45]; instrument fell Δz = -0.78 m (tilt 89.4 deg)"
          ].join("\n"),
          patch: "// Waiting for Grok-4.7 diagnostic reasoning turn...",
          sceneState: { sunkLegs: true, openMesh: true, scopeX: 0.78, tipped: true }
        },
        {
          iter: 1,
          tag: "Turn 1 · Grok-4.7 Winding & Floor Alignment",
          score: "0.74",
          tier: "warn",
          gates: [
            { name: "1. Topology", status: "PASS (Watertight)", cls: "status-ok" },
            { name: "2. Dynamics", status: "WARN (22.4 deg tilt)", cls: "status-mid" },
            { name: "3. Affordance", status: "PASS (Clear)", cls: "status-ok" },
            { name: "4. Rubric", status: "0.74 / 1.00", cls: "status-mid" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] PASS — closed procedural triangle winding (volume = 0.0142 m^3), legs at z = 0.000 m",
            "[DYNAMICS_GATE] WARN — 'precision_scope' moved to x = +0.41 m; lateral perturbation induced",
            "  22.4 deg rocking tilt (threshold <= 18.0 deg). Shift CoM deeper inside support margin."
          ].join("\n"),
          patch: JSON.stringify(
            {
              model: "grok-4.7",
              patches: [
                { target_type: "geom", name: "oscilloscope_housing", fields: { close_manifold_caps: true } },
                { target_type: "body", name: "workbench_root", fields: { pos: [0.0, 0.0, 0.0425] } },
                { target_type: "body", name: "precision_scope", fields: { pos: [0.41, 0.0, 0.82] } }
              ]
            },
            null,
            2
          ),
          sceneState: { sunkLegs: false, openMesh: false, scopeX: 0.44, tipped: false }
        },
        {
          iter: 2,
          tag: "Turn 2 · CoM Stabilized Under Perturbation",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (Watertight)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (0.3 deg tilt)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS (Clear)", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[TOPOLOGY_GATE] PASS — watertight 2-manifold, resting floor penetration 0.1 mm",
            "[DYNAMICS_GATE] PASS — 2.0s gravity + 5N lateral impulse settled; E_k = 3.1e-4 J, drop 0.2 mm",
            "[COMPILER] Exported deterministic MJCF + OpenUSD + GLB bundle (checksum sha256:4a80e2)"
          ].join("\n"),
          patch: JSON.stringify(
            {
              model: "grok-4.7",
              patches: [
                { target_type: "body", name: "precision_scope", fields: { pos: [0.16, 0.0, 0.82], euler_deg: [0, 0, 0] } }
              ]
            },
            null,
            2
          ),
          sceneState: { sunkLegs: false, openMesh: false, scopeX: 0.14, tipped: false }
        }
      ]
    },

    corridor_workcell: {
      label: "corridor_workcell.scene.json",
      steps: [
        {
          iter: 0,
          tag: "t = 0 · Gate Jamming & Blocked Robot A* Path",
          score: "0.76",
          tier: "fail",
          gates: [
            { name: "1. Topology", status: "PASS (0.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (0.1 mJ)", cls: "status-ok" },
            { name: "3. Affordance", status: "FAIL (A* blocked)", cls: "status-err" },
            { name: "4. Rubric", status: "0.76 / 1.00", cls: "status-err" }
          ],
          telemetry: [
            "[AFFORDANCE_GATE] FAIL — inward-swinging 'safety_gate' collided with 'pedestal_unit' at +34 deg / +90 deg",
            "  actuation coverage = 37.8% (required >= 90.0%)",
            "[AFFORDANCE_GATE] FAIL — 2.5D EDT-inflated A* (r_agent = 0.18 m) found NO collision-free path",
            "  from waypoint [-0.90, 0.0] to [+0.90, 0.0]; narrowest bottleneck = 0.19 m (< 0.36 m diameter)"
          ].join("\n"),
          patch: "// Waiting for Grok-4.7 diagnostic reasoning turn...",
          sceneState: { repaired: false }
        },
        {
          iter: 1,
          tag: "Turn 1 · Outward Swing & 2.5D A* Corridor Verified",
          score: "1.00",
          tier: "pass",
          gates: [
            { name: "1. Topology", status: "PASS (0.0 mm)", cls: "status-ok" },
            { name: "2. Dynamics", status: "PASS (0.1 mJ)", cls: "status-ok" },
            { name: "3. Affordance", status: "PASS (A* 0.54 m)", cls: "status-ok" },
            { name: "4. Rubric", status: "1.00 / 1.00", cls: "status-ok" }
          ],
          telemetry: [
            "[AFFORDANCE_GATE] PASS — 'safety_gate' reconfigured to outward swing [-90 deg, 0 deg], coverage = 100%",
            "[AFFORDANCE_GATE] PASS — 'pedestal_unit' relocated behind partition bay [0.42, 0.68, 0.0]",
            "[AFFORDANCE_GATE] PASS — 2.5D A* mobile-agent path verified (min clearance 0.54 m >= 2 * r_agent)",
            "[COMPILER] Exported deterministic MJCF + OpenUSD + GLB bundle (checksum sha256:c17b39)"
          ].join("\n"),
          patch: JSON.stringify(
            {
              model: "grok-4.7",
              patches: [
                { target_type: "body", name: "pedestal_unit", fields: { pos: [0.42, 0.68, 0.0] } },
                { target_type: "joint", body: "safety_gate", fields: { range_limits: [-90, 0], open_target: -90 } }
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

  const canvas = document.getElementById("sandbox-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const labelEl = document.getElementById("viewport-scene-label");
  const scoreEl = document.getElementById("viewport-score-badge");
  const gateStripEl = document.getElementById("gate-strip");
  const telemetryEl = document.getElementById("oracle-telemetry-code");
  const patchEl = document.getElementById("grok-patch-code");
  const stepperEl = document.getElementById("iter-stepper");
  const runBtn = document.getElementById("btn-run-loop");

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

    // Reference axes
    ctx.strokeStyle = "hsla(215, 14%, 25%, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, cy + 56);
    ctx.lineTo(w - 28, cy + 56);
    ctx.stroke();

    // Cabinet carcass (top-down orthographic section)
    const boxW = 156;
    const boxD = 104;
    const left = cx - boxW / 2;
    const top = cy - boxD / 2 - 12;

    ctx.fillStyle = "hsl(216, 18%, 11%)";
    ctx.strokeStyle = "hsl(215, 14%, 34%)";
    ctx.lineWidth = 2;
    ctx.fillRect(left, top, boxW, boxD);
    ctx.strokeRect(left, top, boxW, boxD);

    // Drawer prismatic guide & body
    const drawerW = 122;
    const drawerD = 68;
    const extPx = st.drawerExt * 135;
    const dLeft = cx - drawerW / 2;
    const dTop = top + 18 + extPx;

    ctx.fillStyle = st.drawerFixed ? "hsla(199, 86%, 60%, 0.14)" : "hsla(37, 88%, 58%, 0.14)";
    ctx.strokeStyle = st.drawerFixed ? "hsl(199, 86%, 60%)" : "hsl(37, 88%, 58%)";
    ctx.lineWidth = 1.6;
    ctx.fillRect(dLeft, dTop, drawerW, drawerD);
    ctx.strokeRect(dLeft, dTop, drawerW, drawerD);

    // Articulated Door Leaf & Hinge Pivot
    const hingeX = st.hingeAligned ? left + 2 : left + 28;
    const hingeY = top + boxD;
    const doorLen = st.doorOverlap ? 164 : 150;

    ctx.save();
    ctx.translate(hingeX, hingeY);
    ctx.rotate(-st.doorAngle * 0.62);
    ctx.fillStyle = st.doorOverlap ? "hsla(4, 78%, 61%, 0.25)" : "hsla(154, 62%, 50%, 0.22)";
    ctx.strokeStyle = st.doorOverlap ? "hsl(4, 78%, 61%)" : "hsl(154, 62%, 50%)";
    ctx.lineWidth = 2.2;
    ctx.fillRect(0, -5, doorLen, 10);
    ctx.strokeRect(0, -5, doorLen, 10);
    ctx.restore();

    // Hinge pivot marker
    ctx.beginPath();
    ctx.arc(hingeX, hingeY, 5, 0, Math.PI * 2);
    ctx.fillStyle = st.hingeAligned ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.fill();

    if (st.doorOverlap) {
      ctx.beginPath();
      ctx.arc(left + 14, hingeY - 2, 16, 0, Math.PI * 2);
      ctx.strokeStyle = "hsl(4, 78%, 61%)";
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawAnnotations(w, h, "ORTHO TOP-DOWN (XY) · MJCF JOINT SWEEP", tier === "pass" ? "CLEARANCE VERIFIED" : "COLLISION WITNESS");
  }

  function drawWorkbench(w, h, st, tier) {
    const floorY = h * 0.76;
    const cx = w * 0.48;

    // Ground plane z = 0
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

    // Support polygon shading
    ctx.fillStyle = "hsla(199, 86%, 60%, 0.06)";
    ctx.fillRect(left + 10, tableTopY - 56, tableW - 20, 56);

    // Legs
    ctx.fillStyle = st.sunkLegs ? "hsla(4, 78%, 61%, 0.25)" : "hsl(216, 16%, 18%)";
    ctx.strokeStyle = st.sunkLegs ? "hsl(4, 78%, 61%)" : "hsl(215, 14%, 40%)";
    ctx.lineWidth = 1.8;
    ctx.fillRect(left + 10, tableTopY + 10, 12, 86);
    ctx.strokeRect(left + 10, tableTopY + 10, 12, 86);
    ctx.fillRect(left + tableW - 22, tableTopY + 10, 12, 86);
    ctx.strokeRect(left + tableW - 22, tableTopY + 10, 12, 86);

    // Tabletop
    ctx.fillStyle = "hsl(216, 18%, 14%)";
    ctx.strokeStyle = "hsl(215, 14%, 42%)";
    ctx.fillRect(left, tableTopY, tableW, 11);
    ctx.strokeRect(left, tableTopY, tableW, 11);

    // Free-body Precision Scope
    const scopeX = cx + st.scopeX * 125;
    const scopeY = st.tipped ? tableTopY + 22 : tableTopY - 34;

    ctx.save();
    ctx.translate(scopeX, scopeY);
    if (st.tipped) ctx.rotate(0.68);
    ctx.fillStyle = tier === "pass" ? "hsla(154, 62%, 50%, 0.2)" : "hsla(37, 88%, 58%, 0.2)";
    ctx.strokeStyle = st.openMesh ? "hsl(4, 78%, 61%)" : tier === "pass" ? "hsl(154, 62%, 50%)" : "hsl(37, 88%, 58%)";
    ctx.lineWidth = 2;
    if (st.openMesh) ctx.setLineDash([5, 3]);
    ctx.fillRect(-26, 0, 52, 34);
    ctx.strokeRect(-26, 0, 52, 34);
    ctx.setLineDash([]);

    // CoM vector
    ctx.beginPath();
    ctx.arc(0, 17, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = tier === "pass" ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.fill();
    ctx.restore();

    drawAnnotations(w, h, "ORTHO SIDE (XZ) · 2.0s GRAVITY ROLLOUT", tier === "pass" ? "CoM STABLE" : "OVERHANG / FLOOR PENETRATION");
  }

  function drawCorridor(w, h, st, tier) {
    const cy = h * 0.56;
    const cx = w * 0.5;

    // Corridor walls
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

    // Equipment Pedestal
    const pedX = st.repaired ? cx + 62 : cx + 14;
    const pedY = st.repaired ? cy - 88 : cy - 18;
    ctx.fillStyle = st.repaired ? "hsla(199, 86%, 60%, 0.16)" : "hsla(4, 78%, 61%, 0.24)";
    ctx.strokeStyle = st.repaired ? "hsl(199, 86%, 60%)" : "hsl(4, 78%, 61%)";
    ctx.lineWidth = 1.8;
    ctx.fillRect(pedX - 18, pedY - 18, 36, 36);
    ctx.strokeRect(pedX - 18, pedY - 18, 36, 36);

    // Safety Gate Leaf
    ctx.save();
    ctx.translate(cx - 26, cy - 52);
    ctx.rotate(st.repaired ? -1.35 : 0.62);
    ctx.strokeStyle = st.repaired ? "hsl(154, 62%, 50%)" : "hsl(4, 78%, 61%)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(56, 0);
    ctx.stroke();
    ctx.restore();

    // 2.5D A* Mobile Agent Trajectory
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

    // Robot footprint circle
    ctx.beginPath();
    ctx.arc(st.repaired ? w - 68 : cx - 26, cy + 4, 15, 0, Math.PI * 2);
    ctx.fillStyle = st.repaired ? "hsla(154, 62%, 50%, 0.2)" : "hsla(4, 78%, 61%, 0.2)";
    ctx.fill();
    ctx.stroke();

    drawAnnotations(w, h, "2.5D VOLUMETRIC A* · r_agent = 0.18 m", tier === "pass" ? "PATH CLEAR (0.54 m)" : "CORRIDOR BLOCKED");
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
      scoreEl.textContent = "Rubric: " + step.score;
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
          const label = idx === 0 ? "t=0 Broken" : idx === task.steps.length - 1 ? "Verified" : "Turn " + idx;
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
      runBtn.textContent = "Run Grok-4.7 Self-Heal";
    }
  }

  function runSelfHealAnimation() {
    stopPlayback();
    const task = TASKS[currentTaskKey];
    currentStepIdx = 0;
    renderSandbox();
    if (runBtn) runBtn.textContent = "Healing Scene...";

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

  // Modal Setup for Cloud API / Private Beta Provisioning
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
      const tier = (tierSelect || {}).value || "Cloud Pro ($49/mo)";
      const workload = (document.getElementById("field-workload") || {}).value || "";

      const reqId = "AXM-" + Math.floor(100000 + Math.random() * 900000);
      if (statusBox) {
        const subject = encodeURIComponent("[Axium Cloud Beta " + reqId + "] " + company + " — " + tier);
        const body = encodeURIComponent(
          "Work Email: " + email + "\nCompany: " + company + "\nPlan: " + tier + "\nTarget Pipeline: " + workload
        );
        statusBox.innerHTML =
          "Provisioning ticket <strong>" +
          reqId +
          "</strong> queued for <strong>" +
          email.replace(/[<>&"]/g, "") +
          '</strong>. For priority onboarding, <a href="mailto:yaozhe@axiumspatial.com?subject=' +
          subject +
          "&body=" +
          body +
          '" style="text-decoration:underline;font-weight:600;">confirm via workspace email &rarr;</a>';
        statusBox.classList.add("visible");
      }
    });
  }

  // Initial mount
  setTimeout(function () {
    renderSandbox();
    resizeCanvas();
  }, 30);
})();
