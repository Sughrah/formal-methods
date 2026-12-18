# Insulin Pump Dashboard — Visual Displays & Safety Monitor

A zero-dependency static web application with a modern medical dashboard UI, realistic patient and insulin pump visuals, SVG charts, radial gauges, bolus calculation, and formal safety invariant checks.

## Project Files
- `index.html` — Dashboard layout with hero header, pump unit showcase card, gauges, charts, bolus calculator, and formal safety panel
- `style.css` — Responsive clinical SaaS stylesheet
- `app.js` — Live state management, SVG area/line chart, donut chart, radial gauges, HUD overlay updates, and delivery event log
- `assets/patient.jpg` — Realistic patient portrait photo
- `assets/insulin-pump.jpg` — Realistic wearable insulin pump photo
- `vercel.json` — Vercel static hosting configuration

## How to Deploy on GitHub + Vercel
https://formal-methods-insulin-pump-dashboa-rho.vercel.app/
1. Unzip this folder.
2. Create a new repository on **GitHub**.
3. Upload all files **including the `assets` folder** to the root of your repository and commit.
4. Go to **Vercel** → **Add New Project** → Import your GitHub repository.
5. Keep Framework Preset as **Other** (no build command needed) and click **Deploy**.

## Run Locally
Double-click `index.html` in any modern browser.
