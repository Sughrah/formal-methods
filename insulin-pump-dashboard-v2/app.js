// Insulin Pump Dashboard — Enhanced UI, Visual Displays & Formal Safety Checks

const GLUCOSE_DATA = {
  Exercise: [
    { t: "08:00", v: 138 }, { t: "09:00", v: 126 }, { t: "10:00", v: 102 },
    { t: "11:00", v: 84 },  { t: "12:00", v: 68 },  { t: "13:00", v: 92 },
    { t: "14:00", v: 118 }, { t: "15:00", v: 124 }, { t: "16:00", v: 110 }
  ],
  Meal: [
    { t: "08:00", v: 112 }, { t: "09:00", v: 148 }, { t: "10:00", v: 196 },
    { t: "11:00", v: 174 }, { t: "12:00", v: 132 }, { t: "13:00", v: 185 },
    { t: "14:00", v: 165 }, { t: "15:00", v: 142 }, { t: "16:00", v: 128 }
  ],
  Insulin: [
    { t: "08:00", v: 210 }, { t: "09:00", v: 188 }, { t: "10:00", v: 162 },
    { t: "11:00", v: 140 }, { t: "12:00", v: 126 }, { t: "13:00", v: 118 },
    { t: "14:00", v: 122 }, { t: "15:00", v: 130 }, { t: "16:00", v: 120 }
  ],
  Sleep: [
    { t: "00:00", v: 118 }, { t: "01:00", v: 112 }, { t: "02:00", v: 105 },
    { t: "03:00", v: 98 },  { t: "04:00", v: 102 }, { t: "05:00", v: 115 },
    { t: "06:00", v: 126 }, { t: "07:00", v: 134 }, { t: "08:00", v: 130 }
  ],
  Other: [
    { t: "08:00", v: 145 }, { t: "09:00", v: 168 }, { t: "10:00", v: 205 },
    { t: "11:00", v: 192 }, { t: "12:00", v: 158 }, { t: "13:00", v: 144 },
    { t: "14:00", v: 136 }, { t: "15:00", v: 152 }, { t: "16:00", v: 140 }
  ]
};

const state = {
  filter: "Meal",
  logs: []
};

const el = (id) => document.getElementById(id);

const GAUGE_CIRC = 2 * Math.PI * 54;
const DONUT_CIRC = 2 * Math.PI * 56;

let toastTimer = null;
function showToast(msg, type = "ok") {
  const toast = el("toast");
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

function getNum(id, fallback = 0) {
  const v = parseFloat(el(id).value);
  return Number.isFinite(v) ? v : fallback;
}

function setRadialArc(circleId, percent, color) {
  const clamped = Math.max(0, Math.min(100, percent));
  const arc = el(circleId);
  arc.style.strokeDasharray = `${GAUGE_CIRC}`;
  arc.style.strokeDashoffset = `${GAUGE_CIRC * (1 - clamped / 100)}`;
  if (color) arc.setAttribute("stroke", color);
}

function renderGlucoseChart() {
  const series = GLUCOSE_DATA[state.filter] || GLUCOSE_DATA.Meal;
  const svg = el("glucoseChart");
  const W = 640, H = 245;
  const padL = 44, padR = 20, padT = 20, padB = 34;
  const minY = 40, maxY = 250;

  const xPos = (i) => padL + (i / (series.length - 1)) * (W - padL - padR);
  const yPos = (v) => padT + (1 - (Math.min(maxY, Math.max(minY, v)) - minY) / (maxY - minY)) * (H - padT - padB);

  const highY = yPos(180);
  const lowY = yPos(70);
  const baseY = H - padB;

  const coords = series.map((pt, i) => ({ x: xPos(i), y: yPos(pt.v), pt }));
  const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`;

  let html = `
    <defs>
      <linearGradient id="glucoseArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.26" />
        <stop offset="100%" stop-color="#7c3aed" stop-opacity="0.02" />
      </linearGradient>
    </defs>
  `;

  // Target range shaded band
  html += `<rect x="${padL}" y="${highY}" width="${W - padL - padR}" height="${lowY - highY}" fill="#ecfdf5" opacity="0.72" />`;

  // Subtle horizontal threshold lines
  html += `<line x1="${padL}" y1="${highY}" x2="${W - padR}" y2="${highY}" stroke="#ec4899" stroke-width="1.5" stroke-dasharray="6 5" />`;
  html += `<text x="${padL - 8}" y="${highY + 4}" text-anchor="end" font-size="11" fill="#be185d" font-weight="700">180</text>`;

  html += `<line x1="${padL}" y1="${lowY}" x2="${W - padR}" y2="${lowY}" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="6 5" />`;
  html += `<text x="${padL - 8}" y="${lowY + 4}" text-anchor="end" font-size="11" fill="#b91c1c" font-weight="700">70</text>`;

  // Area & line
  html += `<path d="${areaD}" fill="url(#glucoseArea)" />`;
  html += `<path d="${lineD}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`;

  // Points & labels
  coords.forEach(({ x, y, pt }) => {
    const ptColor = pt.v > 180 ? "#ec4899" : pt.v < 70 ? "#dc2626" : "#7c3aed";
    html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${ptColor}" stroke="#fff" stroke-width="2"><title>${pt.t}: ${pt.v} mg/dL</title></circle>`;
    html += `<text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#64748b">${pt.t}</text>`;
  });

  svg.innerHTML = html;

  // Update summary stats & Time in Range donut
  const values = series.map((p) => p.v);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const sd = Math.sqrt(variance);
  const cv = Math.round((sd / mean) * 100);

  const lowCount = values.filter((v) => v < 70).length;
  const highCount = values.filter((v) => v > 180).length;

  const lowPct = Math.round((lowCount / values.length) * 100);
  const highPct = Math.round((highCount / values.length) * 100);
  const inPct = Math.max(0, 100 - lowPct - highPct);

  el("hypoValue").textContent = `${lowPct}%`;
  el("variabilityValue").textContent = `${cv}%`;
  el("avgGlucoseValue").textContent = `${Math.round(mean)} mg/dL`;

  el("headerTirValue").textContent = `${inPct}%`;
  el("tirCardBig").textContent = `${inPct}%`;
  el("tirCenterText").textContent = `${inPct}%`;
  el("legIn").textContent = `${inPct}%`;
  el("legHigh").textContent = `${highPct}%`;
  el("legLow").textContent = `${lowPct}%`;

  const setDonutSeg = (id, pct, offsetPct) => {
    const arc = el(id);
    const len = (pct / 100) * DONUT_CIRC;
    arc.style.strokeDasharray = `${len} ${DONUT_CIRC}`;
    arc.style.strokeDashoffset = `${-(offsetPct / 100) * DONUT_CIRC}`;
    arc.style.transform = "rotate(-90deg)";
    arc.style.transformOrigin = "80px 80px";
  };

  setDonutSeg("tirInArc", inPct, 0);
  setDonutSeg("tirHighArc", highPct, inPct);
  setDonutSeg("tirLowArc", lowPct, inPct + highPct);
}

function updateDashboard() {
  const name = el("patientName").value.trim() || "Patient";
  const age = getNum("patientAge", 22);
  const weight = getNum("patientWeight", 65);
  const dtype = el("diabetesType").value;

  const battery = Math.max(0, Math.min(100, Math.round(getNum("batterySlider", 82))));
  const reservoir = Math.max(0, Math.min(300, getNum("reservoirInput", 145)));
  const infusionDay = Math.round(getNum("infusionDay", 2));
  const cgmState = el("cgmState").value;

  const currentSugar = Math.max(20, getNum("currentSugar", 165));
  const carbs = Math.max(0, getNum("carbsInput", 45));
  const targetSugar = Math.max(70, getNum("targetSugar", 120));
  const carbRatio = Math.max(1, getNum("carbRatio", 10));
  const isf = Math.max(10, getNum("sensitivityFactor", 50));
  const iob = Math.max(0, getNum("iobInput", 0.8));

  const cgmSwitch = el("toggleCgm").checked;
  const pumpSwitch = el("togglePump").checked;
  const healthSwitch = el("toggleHealth").checked;

  // Header
  el("greetingText").textContent = `${getGreeting()}, ${name}!`;
  el("patientSubtitle").textContent = `Age ${age} \u2022 ${dtype} \u2022 Weight ${weight} kg`;

  // Bolus formulas
  const carbDose = carbs / carbRatio;
  const correctionDose = Math.max(0, (currentSugar - targetSugar) / isf);
  const rawTotal = carbDose + correctionDose - iob;
  const totalBolus = Math.max(0, Math.round(rawTotal * 10) / 10);

  el("carbDoseVal").textContent = `${carbDose.toFixed(1)} U`;
  el("carbDoseFormula").textContent = `${carbs}g / ${carbRatio}`;
  el("correctionVal").textContent = `${correctionDose.toFixed(1)} U`;
  el("correctionFormula").textContent = `(${currentSugar} - ${targetSugar}) / ${isf}`;
  el("iobVal").textContent = `-${iob.toFixed(1)} U`;
  el("totalBolusVal").textContent = `${totalBolus.toFixed(1)} U`;

  // Device photo HUD overlays
  el("deviceHudBattery").textContent = `${battery}%`;
  el("deviceHudReservoir").textContent = `${reservoir.toFixed(1)} U`;
  el("deviceHudCgm").textContent = cgmSwitch ? cgmState : "Off";
  el("deviceDayBadge").textContent = `Set Day ${infusionDay} / 3`;

  // Battery visual status
  const batCard = el("batteryControlCard");
  const batBadge = el("batteryStatusBadge");
  const kpiBat = el("kpiBatteryCard");
  const headerBat = el("headerBattery");

  let batColor = "#10b981";
  let batLabel = "Good - Working";
  if (battery === 0) {
    batColor = "#dc2626";
    batLabel = "Dead - Pump Stopped";
    batCard.className = "card card-dark border-danger";
    batBadge.className = "status-chip chip-danger";
    kpiBat.className = "kpi-solid kpi-red";
    headerBat.className = "pill pill-red";
  } else if (battery <= 15) {
    batColor = "#f59e0b";
    batLabel = "Low - Warning Only";
    batCard.className = "card card-dark border-warn";
    batBadge.className = "status-chip chip-warn";
    kpiBat.className = "kpi-solid kpi-amber";
    headerBat.className = "pill pill-amber";
  } else {
    batCard.className = "card card-dark border-ok";
    batBadge.className = "status-chip chip-ok";
    kpiBat.className = "kpi-solid kpi-navy";
    headerBat.className = "pill pill-green";
  }

  batBadge.textContent = `${battery}% \u2022 ${batLabel}`;
  headerBat.textContent = `Battery: ${battery}%`;
  el("kpiBatteryVal").textContent = `${battery}%`;
  el("kpiBatterySub").textContent = batLabel;
  el("gaugeBatteryText").textContent = `${battery}%`;
  setRadialArc("gaugeBatteryArc", battery, batColor);

  // Reservoir visual status
  const resPct = (reservoir / 300) * 100;
  const resColor = reservoir <= 20 ? "#dc2626" : reservoir <= 60 ? "#f59e0b" : "#059669";
  el("headerReservoir").textContent = `Reservoir: ${reservoir.toFixed(1)}U`;
  el("kpiReservoirVal").textContent = `${reservoir.toFixed(1)} U`;
  el("kpiReservoirSub").textContent = reservoir <= 0 ? "Empty" : reservoir <= 20 ? "Critical Low" : "Available";
  el("kpiReservoirCard").className = `kpi-solid ${reservoir <= 20 ? "kpi-red" : reservoir <= 60 ? "kpi-amber" : "kpi-green"}`;
  el("gaugeReservoirText").textContent = `${Math.round(reservoir)}U`;
  setRadialArc("gaugeReservoirArc", resPct, resColor);

  // Sugar visual status
  let sugarSub = "In Range";
  let sugarColor = "#2563eb";
  let sugarKpiClass = "kpi-blue";
  if (currentSugar < 70) {
    sugarSub = "Low (Hypo)";
    sugarColor = "#dc2626";
    sugarKpiClass = "kpi-red";
  } else if (currentSugar > 180) {
    sugarSub = "High (Hyper)";
    sugarColor = "#ec4899";
    sugarKpiClass = "kpi-amber";
  }
  el("kpiSugarVal").textContent = `${currentSugar} mg/dL`;
  el("kpiSugarSub").textContent = sugarSub;
  el("kpiSugarCard").className = `kpi-solid ${sugarKpiClass}`;
  el("gaugeSugarText").textContent = `${currentSugar}`;
  setRadialArc("gaugeSugarArc", Math.min(100, (currentSugar / 300) * 100), sugarColor);

  // Infusion day label
  el("infusionDayLabel").textContent = infusionDay >= 3 ? "Day 3 (Replace Soon)" : `Day ${infusionDay}`;

  // Connections text
  el("cgmConnText").textContent = cgmSwitch ? cgmState : "Disabled";
  el("pumpConnText").textContent = pumpSwitch && battery > 0 ? `Battery ${battery}%` : battery === 0 ? "Powered Off" : "Disconnected";
  el("healthConnText").textContent = healthSwitch ? "Synced" : "Paused";

  // Formal Safety Invariants
  const invariants = [
    {
      expr: "battery > 0",
      desc: "Pump power available",
      status: battery === 0 ? "FAIL" : battery <= 15 ? "WARN" : "PASS",
      block: battery === 0
    },
    {
      expr: "cgm == Connected",
      desc: "Valid sensor feedback",
      status: !cgmSwitch || cgmState !== "Connected" ? "FAIL" : "PASS",
      block: !cgmSwitch || cgmState !== "Connected"
    },
    {
      expr: "pump == Active",
      desc: "Pump connection online",
      status: pumpSwitch ? "PASS" : "FAIL",
      block: !pumpSwitch
    },
    {
      expr: "reservoir >= bolus",
      desc: `${reservoir.toFixed(1)}U >= ${totalBolus.toFixed(1)}U`,
      status: reservoir >= totalBolus ? (reservoir <= 20 ? "WARN" : "PASS") : "FAIL",
      block: reservoir < totalBolus
    },
    {
      expr: "infusionDay <= 3",
      desc: `Current: Day ${infusionDay}`,
      status: infusionDay >= 3 ? "WARN" : "PASS",
      block: false
    }
  ];

  const hasBlock = invariants.some((inv) => inv.block);
  const hasWarn = invariants.some((inv) => inv.status === "WARN");

  el("invariantsList").innerHTML = invariants.map((inv) => {
    const cls = inv.status === "PASS" ? "chip-ok" : inv.status === "WARN" ? "chip-warn" : "chip-danger";
    return `
      <li class="invariant-item">
        <div>
          <div class="invariant-expr">${inv.expr}</div>
          <div class="invariant-desc">${inv.desc}</div>
        </div>
        <span class="status-chip ${cls}">${inv.status}</span>
      </li>
    `;
  }).join("");

  const safetyChip = el("overallSafetyChip");
  const pumpPill = el("headerPumpState");
  const banner = el("alertBanner");
  const deliverBtn = el("deliverBtn");
  const avatarDot = el("avatarStatusDot");
  const deviceStatusBadge = el("deviceStatusBadge");

  if (hasBlock) {
    safetyChip.className = "status-chip chip-danger";
    safetyChip.textContent = "DELIVERY BLOCKED";
    pumpPill.className = "pill pill-red";
    pumpPill.textContent = battery === 0 ? "Pump Stopped" : "Delivery Blocked";
    avatarDot.className = "avatar-dot dot-danger";
    deviceStatusBadge.className = "hud-pill hud-danger";
    deviceStatusBadge.innerHTML = `<span class="hud-dot"></span> ${battery === 0 ? "STOPPED" : "BLOCKED"}`;
    el("totalBolusStatus").textContent = "Blocked by Safety Rule";
    deliverBtn.disabled = true;

    const reasons = invariants.filter((i) => i.block).map((i) => i.expr).join(", ");
    banner.className = "alert-banner danger";
    el("alertMessage").textContent = `Safety lock active — Delivery blocked until satisfied: ${reasons}.`;
  } else if (hasWarn) {
    safetyChip.className = "status-chip chip-warn";
    safetyChip.textContent = "PASS (WARNINGS)";
    pumpPill.className = "pill pill-amber";
    pumpPill.textContent = "Pump Running (Warning)";
    avatarDot.className = "avatar-dot dot-warn";
    deviceStatusBadge.className = "hud-pill hud-warn";
    deviceStatusBadge.innerHTML = `<span class="hud-dot"></span> WARNING`;
    el("totalBolusStatus").textContent = totalBolus > 0 ? "Ready (With Warning)" : "No Dose Needed";
    deliverBtn.disabled = totalBolus <= 0;

    banner.className = "alert-banner warn";
    el("alertMessage").textContent = battery <= 15
      ? "Low battery warning (<=15%). Pump still operates, recharge soon."
      : infusionDay >= 3
        ? "Infusion set is on Day 3. Consider replacing the site soon."
        : "Low reservoir warning. Refill cartridge soon.";
  } else {
    safetyChip.className = "status-chip chip-ok";
    safetyChip.textContent = "ALL CHECKS PASS";
    pumpPill.className = "pill pill-green";
    pumpPill.textContent = "Pump Running";
    avatarDot.className = "avatar-dot dot-ok";
    deviceStatusBadge.className = "hud-pill hud-ok";
    deviceStatusBadge.innerHTML = `<span class="hud-dot"></span> ACTIVE`;
    el("totalBolusStatus").textContent = totalBolus > 0 ? "Ready to Deliver" : "No Dose Needed";
    deliverBtn.disabled = totalBolus <= 0;
    banner.className = "alert-banner hidden";
  }

  // Sticky bar
  el("stickyMeta").textContent = `Total Bolus \u2022 Reservoir ${reservoir.toFixed(1)} U \u2022 Battery ${battery}%`;
  el("stickyDose").textContent = `${totalBolus.toFixed(1)} Units`;
}

function renderLog() {
  const tbody = el("logTableBody");
  if (state.logs.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">No insulin deliveries recorded yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.logs.map((row) => `
    <tr>
      <td>${row.time}</td>
      <td>${row.sugar} mg/dL</td>
      <td>${row.carbs} g</td>
      <td><strong>${row.dose.toFixed(1)} U</strong></td>
      <td><span class="status-chip chip-ok">${row.status}</span></td>
    </tr>
  `).join("");
}

function bindEvents() {
  const watchedIds = [
    "patientName", "patientAge", "patientWeight", "diabetesType",
    "batterySlider", "reservoirInput", "infusionDay", "cgmState",
    "currentSugar", "carbsInput", "targetSugar", "carbRatio",
    "sensitivityFactor", "iobInput", "toggleCgm", "togglePump", "toggleHealth"
  ];
  watchedIds.forEach((id) => {
    el(id).addEventListener("input", updateDashboard);
    el(id).addEventListener("change", updateDashboard);
  });

  // Battery preset buttons
  document.querySelectorAll("[data-battery]").forEach((btn) => {
    btn.addEventListener("click", () => {
      el("batterySlider").value = btn.dataset.battery;
      updateDashboard();
    });
  });

  // Activity filter buttons
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.filter = btn.dataset.filter;
      el("activeFilterLabel").textContent = state.filter;
      renderGlucoseChart();
    });
  });

  // Refill reservoir
  el("refillBtn").addEventListener("click", () => {
    el("reservoirInput").value = 300;
    updateDashboard();
    showToast("Reservoir refilled to 300.0 Units.", "ok");
  });

  // Deliver Insulin
  el("deliverBtn").addEventListener("click", () => {
    const reservoir = getNum("reservoirInput", 0);
    const dose = parseFloat(el("totalBolusVal").textContent) || 0;
    if (dose <= 0) {
      showToast("No insulin dose needed right now.", "error");
      return;
    }
    if (reservoir < dose) {
      showToast("Insufficient insulin in reservoir.", "error");
      return;
    }
    const nextRes = Math.max(0, Math.round((reservoir - dose) * 10) / 10);
    el("reservoirInput").value = nextRes;

    const currentIob = getNum("iobInput", 0);
    el("iobInput").value = Math.round((currentIob + dose) * 10) / 10;

    state.logs.unshift({
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      sugar: getNum("currentSugar", 165),
      carbs: getNum("carbsInput", 45),
      dose,
      status: "Delivered"
    });
    renderLog();
    updateDashboard();
    showToast(`Delivered ${dose.toFixed(1)} U insulin. Reservoir: ${nextRes.toFixed(1)} U.`, "ok");
  });

  // Clear log
  el("clearLogBtn").addEventListener("click", () => {
    state.logs = [];
    renderLog();
  });
}

bindEvents();
renderGlucoseChart();
updateDashboard();
