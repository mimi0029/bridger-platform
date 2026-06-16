# BridgER Platform

BridgER is a static, front-end project generated from the supplied PRD. It presents an adaptive, data-driven web application for low-carbon building retrofit assessment through visual facade analysis, digital-twin profiling, and multi-objective optimization.

## What is included

- Dark minimalist technology interface with navy, dark gray, silver, cyan, and gold accents.
- Data Acquisition Engine with geolocation/climate tagging, facade image upload, usage sliders, HVAC status, settlement context, and power limit controls.
- Digital Twin and Profiling Engine with a blueprint-style processing canvas, extracted material properties, baseline EUI, and annual discomfort hours.
- Adaptive Recommendation Engine with a canvas-based Pareto-front visualization, objective switching, hover tooltips, strategy cards, and PDF-ready report export through the browser print dialog.
- Default PRD scenario: Cilincing dwelling, no AC, 1300VA limit, zinc roofing, poor insulation, baseline EUI around 23.9 kWh/m2/yr, and 4000+ discomfort hours.

## Run locally

Open `index.html` directly in a browser.

No package installation, build step, or network access is required.

## Project structure

```text
bridger-platform/
  index.html
  styles.css
  app.js
  assets/
    cilincing-facade.png
  README.md
```

## Notes

This is an interactive product prototype. The visual algorithm, climate lookup, digital twin, NSGA-III optimization, and PDF generation are simulated in-browser to demonstrate the intended product workflow and UX.
