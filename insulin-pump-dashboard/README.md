# Insulin Pump Dashboard — Visual Displays & Safety Monitor

A zero-dependency static web application built for **Formal Methods in Software Engineering** assignments. It simulates an insulin pump with live visual displays, SVG charts, radial gauges, a bolus dose calculator, and formal safety invariant checks.

## Features
- **Patient Profile** — Editable name, age, weight, and diabetes type (Type 1 / Type 2)
- **Battery Control** — Live slider (0–100%) and quick presets (100%, 50%, 15% warning, 0% stop)
- **Visual Displays (SVG)** — Glucose trend line chart with activity filters (`Exercise`, `Meal`, `Insulin`, `Sleep`, `Other`), Time in Range donut chart, and 3 radial progress gauges (Battery, Reservoir, Sugar)
- **Control Panel & Connections** — Infusion set day slider, reservoir input/refill (300 U), CGM sensor state (`Connected`, `Disconnected`, `Sensor Expired`), and connection toggles
- **Bolus Calculator** — Live calculation of Carb Dose, Correction Dose, minus IOB, and Total Bolus
- **Formal Safety Invariants** — Live `PASS` / `WARN` / `FAIL` checks that automatically block insulin delivery when safety conditions are violated
- **Delivery Event Log** — Records each delivered bolus with timestamp, glucose, carbs, and dose

## How to Deploy on GitHub + Vercel
1. Unzip this folder.
2. Create a new repository on **GitHub**.
3. Upload all 5 files (`index.html`, `style.css`, `app.js`, `vercel.json`, `README.md`) to the root of the repository and commit.
4. Go to **Vercel** → **Add New Project** → Import your GitHub repository.
5. Leave the Framework Preset as **Other** (no build command needed) and click **Deploy**.

## Run Locally
Simply double-click `index.html` in any modern browser.
