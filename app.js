const state = {
  location: "Cilincing, Jakarta, Indonesia",
  climate: {
    zone: "ASHRAE 1A",
    label: "Hot Humid",
    heat: "Extreme heat periods: 104 days/year",
    irradiance: "Solar irradiance: 5.1 kWh/m2/day",
  },
  occupancy: 68,
  applianceLoad: 420,
  hvac: "Natural Ventilation",
  settlement: "Informal",
  powerLimit: 1300,
  objective: "thermal",
  imageSrc: "assets/cilincing-facade.png",
  selectedSolution: null,
  plottedSolutions: [],
};

const properties = [
  ["Roof Material", "Corrugated zinc sheet", "0.91"],
  ["Roof U-value", "5.80 W/m2K", "0.78"],
  ["Wall Assembly", "Uninsulated masonry", "0.83"],
  ["Wall U-value", "2.15 W/m2K", "0.74"],
  ["Window-to-Wall Ratio", "0.34", "0.81"],
  ["Solar Heat Gain Coefficient", "0.76", "0.69"],
  ["Infiltration Risk", "High", "0.72"],
];

const solutionSets = {
  thermal: [
    {
      id: "T1",
      name: "Reflective Roof and Targeted Shading",
      eui: 24.8,
      discomfort: 1880,
      carbon: 18,
      cost: "$",
      action: "High-reflectance roof coating, 650 mm external shading, and operable vent tuning.",
    },
    {
      id: "T2",
      name: "Passive Survival Package",
      eui: 25.7,
      discomfort: 1300,
      carbon: 22,
      cost: "$$",
      action: "Cool roof coating, EPS roof insulation, north-west shading, and night-purge airflow.",
      recommended: true,
    },
    {
      id: "T3",
      name: "Thermal Envelope Upgrade",
      eui: 29.4,
      discomfort: 940,
      carbon: 28,
      cost: "$$$",
      action: "EPS insulation, low-SHGC glazing film, air sealing, and controlled fan assistance.",
    },
    {
      id: "T4",
      name: "Comfort Priority Retrofit",
      eui: 37.6,
      discomfort: 720,
      carbon: 36,
      cost: "$$$",
      action: "Envelope upgrade plus intermittent efficient cooling within verified power limits.",
    },
  ],
  pedf: [
    {
      id: "P1",
      name: "PV-Ready Passive First",
      eui: 38.2,
      discomfort: 990,
      carbon: 42,
      cost: "$$",
      action: "Envelope load reduction, 2.0 kWp photovoltaic allowance, and flexible appliance scheduling.",
    },
    {
      id: "P2",
      name: "PEDF Balanced Integration",
      eui: 22.4,
      discomfort: 720,
      carbon: 68,
      cost: "$$$",
      action: "3.2 kWp PV, 6 kWh storage, DC-ready critical loads, and thermal pre-cooling logic.",
      recommended: true,
    },
    {
      id: "P3",
      name: "Near-Zero Carbon Retrofit",
      eui: 14.8,
      discomfort: 610,
      carbon: 82,
      cost: "$$$$",
      action: "4.5 kWp PV, 10 kWh storage, DC distribution, flexible HVAC control, and peak shaving.",
    },
    {
      id: "P4",
      name: "Deep Decarbonization Edge",
      eui: 10.6,
      discomfort: 560,
      carbon: 88,
      cost: "$$$$$",
      action: "High-efficiency envelope, expanded storage, demand response, and grid-interactive controls.",
    },
  ],
};

const dom = {
  stageButtons: [...document.querySelectorAll(".stage-button")],
  panels: [...document.querySelectorAll(".stage-panel")],
  heroStartButton: document.querySelector("#heroStartButton"),
  headerStartButton: document.querySelector("#headerStartButton"),
  locationInput: document.querySelector("#locationInput"),
  detectLocationButton: document.querySelector("#detectLocationButton"),
  climateSummary: document.querySelector("#climateSummary"),
  uploadZone: document.querySelector("#uploadZone"),
  facadeInput: document.querySelector("#facadeInput"),
  facadePreview: document.querySelector("#facadePreview"),
  browseButton: document.querySelector("#browseButton"),
  cameraButton: document.querySelector("#cameraButton"),
  occupancySlider: document.querySelector("#occupancySlider"),
  occupancyValue: document.querySelector("#occupancyValue"),
  applianceSlider: document.querySelector("#applianceSlider"),
  applianceValue: document.querySelector("#applianceValue"),
  runAnalysisButton: document.querySelector("#runAnalysisButton"),
  runOptimizationButton: document.querySelector("#runOptimizationButton"),
  analysisStatus: document.querySelector("#analysisStatus"),
  processingStack: document.querySelector("#processingStack"),
  baselineEui: document.querySelector("#baselineEui"),
  baselineComfort: document.querySelector("#baselineComfort"),
  propertiesTable: document.querySelector("#propertiesTable"),
  blueprintCanvas: document.querySelector("#blueprintCanvas"),
  objectiveButtons: [...document.querySelectorAll(".objective-button")],
  paretoCanvas: document.querySelector("#paretoCanvas"),
  chartTooltip: document.querySelector("#chartTooltip"),
  strategyCards: document.querySelector("#strategyCards"),
  selectedSolutionLabel: document.querySelector("#selectedSolutionLabel"),
  comfortDrop: document.querySelector("#comfortDrop"),
  carbonDrop: document.querySelector("#carbonDrop"),
  exportButton: document.querySelector("#exportButton"),
  printReportButton: document.querySelector("#printReportButton"),
  printReport: document.querySelector("#printReport"),
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

function baseline() {
  const hvacEnergy = {
    "Natural Ventilation": 0,
    "Intermittent AC": 33,
    "24/7 AC": 72,
  }[state.hvac];

  const hvacComfort = {
    "Natural Ventilation": 0,
    "Intermittent AC": -1220,
    "24/7 AC": -2660,
  }[state.hvac];

  const powerComfort = state.powerLimit === 1300 ? 180 : state.powerLimit === 2200 ? -80 : -180;
  const settlementEnergy = state.settlement === "Formal" ? 9.2 : 0;
  const settlementComfort = state.settlement === "Formal" ? -420 : 0;
  const eui = clamp(
    23.9 + hvacEnergy + (state.applianceLoad - 420) / 92 + (state.occupancy - 68) * 0.045 + settlementEnergy,
    16,
    145,
  );
  const discomfort = clamp(
    4120 + hvacComfort + powerComfort + (state.occupancy - 68) * 8 + settlementComfort,
    420,
    5400,
  );

  return {
    eui: Number(eui.toFixed(1)),
    discomfort: Math.round(discomfort),
  };
}

function setStage(stage) {
  dom.stageButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.stage === stage);
  });
  dom.panels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === stage);
  });
}

function syncInputState() {
  state.location = dom.locationInput.value.trim() || "Unspecified building location";
  state.occupancy = Number(dom.occupancySlider.value);
  state.applianceLoad = Number(dom.applianceSlider.value);
  state.hvac = document.querySelector("input[name='hvac']:checked").value;
  state.settlement = document.querySelector("input[name='settlement']:checked").value;
  state.powerLimit = Number(document.querySelector("input[name='power']:checked").value);
  dom.occupancyValue.textContent = `${state.occupancy}%`;
  dom.applianceValue.textContent = `${state.applianceLoad} W`;
  updateClimate();
  updateBaselineDisplay();
}

function updateClimate() {
  const lowerLocation = state.location.toLowerCase();
  if (lowerLocation.includes("jakarta") || lowerLocation.includes("cilincing")) {
    state.climate = {
      zone: "ASHRAE 1A",
      label: "Hot Humid",
      heat: "Extreme heat periods: 104 days/year",
      irradiance: "Solar irradiance: 5.1 kWh/m2/day",
    };
  } else if (lowerLocation.includes("dubai") || lowerLocation.includes("riyadh")) {
    state.climate = {
      zone: "ASHRAE 0B",
      label: "Extremely Hot Dry",
      heat: "Extreme heat periods: 168 days/year",
      irradiance: "Solar irradiance: 6.3 kWh/m2/day",
    };
  } else {
    state.climate = {
      zone: "Localized Zone Pending",
      label: "Climate Tag Estimated",
      heat: "Extreme heat periods: model required",
      irradiance: "Solar irradiance: lookup pending",
    };
  }

  dom.climateSummary.innerHTML = `
    <span>${state.climate.zone}</span>
    <span>${state.climate.label}</span>
    <span>${state.climate.irradiance}</span>
  `;
}

function updateBaselineDisplay() {
  const current = baseline();
  dom.baselineEui.textContent = current.eui.toFixed(1);
  dom.baselineComfort.textContent = formatNumber(current.discomfort);
}

function populateProperties() {
  dom.propertiesTable.innerHTML = properties
    .map(
      ([parameter, estimate, confidence]) => `
        <tr>
          <td>${parameter}</td>
          <td>${estimate}</td>
          <td>${confidence}</td>
        </tr>
      `,
    )
    .join("");
}

function drawBlueprint(progress = 1) {
  const canvas = dom.blueprintCanvas;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#10171d";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(54, 214, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(120, 84);
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 155, 520, 265);
  ctx.beginPath();
  ctx.moveTo(42, 155);
  ctx.lineTo(320, 60);
  ctx.lineTo(608, 155);
  ctx.stroke();

  const windows = [
    [110, 205, 76, 78],
    [235, 205, 76, 78],
    [360, 205, 76, 78],
    [485, 205, 52, 78],
  ];
  windows.forEach(([x, y, w, h], index) => {
    ctx.strokeStyle = index < progress * windows.length ? "rgba(54,214,255,0.88)" : "rgba(199,208,215,0.24)";
    ctx.strokeRect(x, y, w, h);
  });

  ctx.strokeStyle = progress > 0.45 ? "rgba(212,168,79,0.94)" : "rgba(199,208,215,0.24)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(42, 155);
  ctx.lineTo(320, 60);
  ctx.lineTo(608, 155);
  ctx.stroke();

  ctx.strokeStyle = progress > 0.68 ? "rgba(113,217,158,0.84)" : "rgba(199,208,215,0.24)";
  ctx.lineWidth = 3;
  ctx.strokeRect(78, 172, 488, 232);

  ctx.restore();

  const labels = [
    ["Zinc roof", 620, 150, progress > 0.45],
    ["WWR 0.34", 600, 270, progress > 0.28],
    ["High infiltration", 560, 390, progress > 0.68],
    ["Uninsulated wall", 160, 480, progress > 0.82],
  ];
  labels.forEach(([label, x, y, active]) => {
    ctx.fillStyle = active ? "rgba(54,214,255,0.95)" : "rgba(199,208,215,0.42)";
    ctx.font = "700 18px Inter, Arial";
    ctx.fillText(label, x, y);
    ctx.beginPath();
    ctx.arc(x - 20, y - 6, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = "700 15px Inter, Arial";
  ctx.fillText(`Visual algorithm progress: ${Math.round(progress * 100)}%`, 34, 42);
}

function runAnalysis() {
  syncInputState();
  setStage("analysis");
  dom.analysisStatus.textContent = "Processing";
  populateProperties();

  const phases = [
    "Climate data linked",
    "DFormerv2 facade segmentation active",
    "Thermal parameter extraction complete",
    "Baseline performance model calibrated",
  ];
  let index = 0;

  const timer = window.setInterval(() => {
    index += 1;
    const progress = Math.min(index / phases.length, 1);
    drawBlueprint(progress);
    dom.processingStack.innerHTML = phases
      .map((phase, phaseIndex) => `<span>${phaseIndex < index ? phase : `${phase} pending`}</span>`)
      .join("");

    if (index >= phases.length) {
      window.clearInterval(timer);
      dom.analysisStatus.textContent = "Baseline Generated";
      updateBaselineDisplay();
    }
  }, 420);
}

function enrichSolutions() {
  const current = baseline();
  return [
    {
      id: "BASE",
      name: "Current State",
      eui: current.eui,
      discomfort: current.discomfort,
      carbon: 0,
      cost: "-",
      action: "Existing building performance anchor.",
      baseline: true,
    },
    ...solutionSets[state.objective],
  ];
}

function axisScale(values, minPad, maxPad) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return [Math.max(0, min - minPad), max + maxPad];
}

function drawPareto() {
  const canvas = dom.paretoCanvas;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const plot = { left: 72, right: width - 34, top: 42, bottom: height - 66 };
  const solutions = enrichSolutions();
  state.plottedSolutions = solutions;

  if (!state.selectedSolution || state.selectedSolution.baseline) {
    state.selectedSolution = solutions.find((solution) => solution.recommended) || solutions[1];
  }

  const [minEui, maxEui] = axisScale(
    solutions.map((solution) => solution.eui),
    8,
    8,
  );
  const [minComfort, maxComfort] = axisScale(
    solutions.map((solution) => solution.discomfort),
    260,
    460,
  );

  const xScale = (eui) => plot.left + ((eui - minEui) / (maxEui - minEui)) * (plot.right - plot.left);
  const yScale = (comfort) =>
    plot.bottom - ((comfort - minComfort) / (maxComfort - minComfort)) * (plot.bottom - plot.top);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#10151b";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(54,214,255,0.08)";
  ctx.lineWidth = 1;
  for (let x = plot.left; x <= plot.right; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, plot.top);
    ctx.lineTo(x, plot.bottom);
    ctx.stroke();
  }
  for (let y = plot.top; y <= plot.bottom; y += 46) {
    ctx.beginPath();
    ctx.moveTo(plot.left, y);
    ctx.lineTo(plot.right, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255,255,255,0.68)";
  ctx.beginPath();
  ctx.moveTo(plot.left, plot.top);
  ctx.lineTo(plot.left, plot.bottom);
  ctx.lineTo(plot.right, plot.bottom);
  ctx.stroke();

  const paretoPoints = solutions.filter((solution) => !solution.baseline).sort((a, b) => a.eui - b.eui);
  ctx.strokeStyle = "rgba(212,168,79,0.86)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  paretoPoints.forEach((solution, index) => {
    const x = xScale(solution.eui);
    const y = yScale(solution.discomfort);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  solutions.forEach((solution) => {
    const x = xScale(solution.eui);
    const y = yScale(solution.discomfort);
    solution.screen = { x, y };
    const selected = solution.id === state.selectedSolution.id;

    ctx.beginPath();
    ctx.arc(x, y, solution.baseline ? 9 : selected ? 10 : 7, 0, Math.PI * 2);
    ctx.fillStyle = solution.baseline ? "#c67555" : selected ? "#d4a84f" : "#36d6ff";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.78)";
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "700 13px Inter, Arial";
    ctx.fillText(solution.id, x + 12, y - 10);
  });

  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = "700 14px Inter, Arial";
  ctx.fillText("EUI (kWh/m2/yr)", plot.right - 140, height - 22);
  ctx.save();
  ctx.translate(22, plot.top + 174);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Annual Thermal Discomfort Hours", 0, 0);
  ctx.restore();

  updateStrategyCards();
}

function findNearestSolution(event) {
  const rect = dom.paretoCanvas.getBoundingClientRect();
  const ratioX = dom.paretoCanvas.width / rect.width;
  const ratioY = dom.paretoCanvas.height / rect.height;
  const x = (event.clientX - rect.left) * ratioX;
  const y = (event.clientY - rect.top) * ratioY;
  return state.plottedSolutions.find((solution) => {
    if (!solution.screen) return false;
    return Math.hypot(solution.screen.x - x, solution.screen.y - y) < 18;
  });
}

function showTooltip(event, solution) {
  const rect = dom.paretoCanvas.getBoundingClientRect();
  dom.chartTooltip.style.display = "block";
  dom.chartTooltip.style.left = `${Math.min(event.clientX - rect.left + 16, rect.width - 276)}px`;
  dom.chartTooltip.style.top = `${Math.max(event.clientY - rect.top - 18, 18)}px`;
  dom.chartTooltip.innerHTML = `
    <strong>${solution.name}</strong><br>
    EUI: ${solution.eui.toFixed(1)} kWh/m2/yr<br>
    Discomfort: ${formatNumber(solution.discomfort)} hrs<br>
    Shift: ${solution.action}
  `;
}

function updateStrategyCards() {
  const current = baseline();
  const target = state.selectedSolution || solutionSets[state.objective].find((solution) => solution.recommended);
  const comfortDrop = Math.round(((current.discomfort - target.discomfort) / current.discomfort) * 100);
  const carbonDrop = target.carbon;

  dom.selectedSolutionLabel.textContent = `${target.id}: ${target.name}`;
  dom.comfortDrop.textContent = `-${Math.max(0, comfortDrop)}%`;
  dom.carbonDrop.textContent = `-${carbonDrop}%`;

  const cards =
    state.objective === "thermal"
      ? [
          {
            title: "High-Reflectance Roof Coating",
            tag: "Passive",
            copy: "Apply a solar-reflective coating to the zinc roof to reduce peak radiant gains during extreme heat periods.",
          },
          {
            title: "External Shading and EPS Roof Insulation",
            tag: "Low Cost",
            copy: "Use targeted overhang depth and lightweight EPS roof insulation where it gives the strongest discomfort reduction per dollar.",
          },
          {
            title: "Ventilation and Load Discipline",
            tag: "Operational",
            copy: "Prioritize night-purge airflow, fan scheduling, and appliance load timing within the 1300VA supply constraint.",
          },
        ]
      : [
          {
            title: "Photovoltaic and Storage Sizing",
            tag: "PEDF",
            copy: "Size PV and battery capacity against reduced loads after passive envelope measures, not against the unoptimized baseline.",
          },
          {
            title: "Direct Current Critical Loads",
            tag: "DC",
            copy: "Move priority loads to a DC-ready path for efficient storage discharge and resilience during grid stress.",
          },
          {
            title: "Flexibility Control Layer",
            tag: "Optimization",
            copy: "Schedule cooling, storage dispatch, and appliance use around heat risk, carbon intensity, and local power limits.",
          },
        ];

  dom.strategyCards.innerHTML = cards
    .map(
      (card) => `
        <article class="strategy-card">
          <header>
            <h4>${card.title}</h4>
            <span>${card.tag}</span>
          </header>
          <p>${card.copy}</p>
        </article>
      `,
    )
    .join("");
}

function runOptimization() {
  syncInputState();
  setStage("optimization");
  state.selectedSolution = solutionSets[state.objective].find((solution) => solution.recommended);
  drawPareto();
}

function buildReport() {
  const current = baseline();
  const target = state.selectedSolution || solutionSets[state.objective].find((solution) => solution.recommended);
  dom.printReport.innerHTML = `
    <h1>BridgER Building Retrofit Assessment</h1>
    <p><strong>Location:</strong> ${state.location}</p>
    <p><strong>Climate:</strong> ${state.climate.zone}, ${state.climate.label}. ${state.climate.heat}. ${state.climate.irradiance}.</p>
    <p><strong>Context:</strong> ${state.settlement} settlement, ${state.powerLimit}VA supply limit, ${state.hvac}, ${state.occupancy}% usage intensity.</p>

    <h2>Baseline Performance</h2>
    <table>
      <tbody>
        <tr><th>Baseline EUI</th><td>${current.eui.toFixed(1)} kWh/m2/yr</td></tr>
        <tr><th>Annual Thermal Discomfort</th><td>${formatNumber(current.discomfort)} hours</td></tr>
      </tbody>
    </table>

    <h2>Extracted Building Properties</h2>
    <table>
      <thead><tr><th>Parameter</th><th>Estimate</th><th>Confidence</th></tr></thead>
      <tbody>
        ${properties
          .map(([parameter, estimate, confidence]) => `<tr><td>${parameter}</td><td>${estimate}</td><td>${confidence}</td></tr>`)
          .join("")}
      </tbody>
    </table>

    <h2>Recommended Strategy</h2>
    <p><strong>${target.name}</strong></p>
    <p>${target.action}</p>
    <table>
      <tbody>
        <tr><th>Projected EUI</th><td>${target.eui.toFixed(1)} kWh/m2/yr</td></tr>
        <tr><th>Projected Discomfort</th><td>${formatNumber(target.discomfort)} hours</td></tr>
        <tr><th>Operational Carbon Reduction</th><td>${target.carbon}%</td></tr>
        <tr><th>Cost Tier</th><td>${target.cost}</td></tr>
      </tbody>
    </table>
  `;
}

function exportReport() {
  buildReport();
  setStage("report");
  window.setTimeout(() => window.print(), 120);
}

function attachUploadHandlers() {
  const openPicker = () => dom.facadeInput.click();
  dom.browseButton.addEventListener("click", openPicker);
  dom.cameraButton.addEventListener("click", openPicker);
  dom.uploadZone.addEventListener("click", (event) => {
    if (event.target.tagName !== "BUTTON") openPicker();
  });
  dom.uploadZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dom.uploadZone.classList.add("dragging");
  });
  dom.uploadZone.addEventListener("dragleave", () => {
    dom.uploadZone.classList.remove("dragging");
  });
  dom.uploadZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dom.uploadZone.classList.remove("dragging");
    const file = event.dataTransfer.files[0];
    if (file) loadFacade(file);
  });
  dom.facadeInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) loadFacade(file);
  });
}

function loadFacade(file) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    state.imageSrc = reader.result;
    dom.facadePreview.src = state.imageSrc;
    dom.facadePreview.alt = `${file.name} facade preview`;
  });
  reader.readAsDataURL(file);
}

function init() {
  dom.stageButtons.forEach((button) => {
    button.addEventListener("click", () => setStage(button.dataset.stage));
  });

  [dom.heroStartButton, dom.headerStartButton].forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector("#input").scrollIntoView({ behavior: "smooth", block: "start" });
      setStage("input");
    });
  });

  dom.detectLocationButton.addEventListener("click", () => {
    dom.locationInput.value = "Cilincing, Jakarta, Indonesia";
    syncInputState();
  });

  [
    dom.locationInput,
    dom.occupancySlider,
    dom.applianceSlider,
    ...document.querySelectorAll("input[name='hvac'], input[name='settlement'], input[name='power']"),
  ].forEach((input) => {
    input.addEventListener("input", syncInputState);
    input.addEventListener("change", syncInputState);
  });

  dom.objectiveButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.objective = button.dataset.objective;
      dom.objectiveButtons.forEach((item) => item.classList.toggle("active", item === button));
      state.selectedSolution = solutionSets[state.objective].find((solution) => solution.recommended);
      drawPareto();
    });
  });

  dom.paretoCanvas.addEventListener("mousemove", (event) => {
    const solution = findNearestSolution(event);
    if (solution) showTooltip(event, solution);
    else dom.chartTooltip.style.display = "none";
  });
  dom.paretoCanvas.addEventListener("mouseleave", () => {
    dom.chartTooltip.style.display = "none";
  });
  dom.paretoCanvas.addEventListener("click", (event) => {
    const solution = findNearestSolution(event);
    if (solution && !solution.baseline) {
      state.selectedSolution = solution;
      drawPareto();
    }
  });

  dom.runAnalysisButton.addEventListener("click", runAnalysis);
  dom.runOptimizationButton.addEventListener("click", runOptimization);
  dom.exportButton.addEventListener("click", exportReport);
  dom.printReportButton.addEventListener("click", exportReport);

  attachUploadHandlers();
  syncInputState();
  populateProperties();
  drawBlueprint(0.18);
  runOptimization();
  setStage("input");
}

window.addEventListener("DOMContentLoaded", init);
