/* ---------------- CONFIG ---------------- */
const API_BASE = "http://127.0.0.1:5000";

/* ---------------- HELPERS ---------------- */
const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);

let stateDistrictMap = {}; // state → district list mapping

/* ---------------- TAB SWITCHING ---------------- */
qsa(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    qsa(".tab").forEach(t => t.classList.remove("active"));
    qsa(".tab-body").forEach(b => b.classList.remove("show"));

    btn.classList.add("active");
    qs(`#${btn.dataset.target}`).classList.add("show");
  });
});

/* ---------------- LOAD META FOR FERTILIZER DROPDOWN ---------------- */
async function loadMeta() {
  try {
    const res = await fetch(`${API_BASE}/meta`);
    const meta = await res.json();

    const cropSelect = qs("#f_crop");
    cropSelect.innerHTML = meta.fert_crop_classes
      .map(c => `<option>${c}</option>`)
      .join("");

  } catch {
    qs("#f_crop").innerHTML = `
      <option>Maize</option>
      <option>Sugarcane</option>
      <option>Cotton</option>
      <option>Paddy</option>`;
  }
}

/* ---------------- LOAD STATES & DISTRICTS ---------------- */
async function loadStateDistricts() {
  try {
    const res = await fetch(`${API_BASE}/states`);
    const data = await res.json();

    const stateSel = qs("#state");
    const districtSel = qs("#district");

    stateDistrictMap = data.mapping;

    // Fill states
    stateSel.innerHTML = `<option value="">Select State</option>`;
    data.states.forEach(s => {
      stateSel.innerHTML += `<option value="${s}">${s}</option>`;
    });

    // On state change → load districts
    stateSel.onchange = () => {
      const state = stateSel.value;
      districtSel.innerHTML = `<option value="">Select District</option>`;

      if (state && stateDistrictMap[state]) {
        stateDistrictMap[state].forEach(d => {
          districtSel.innerHTML += `<option value="${d}">${d}</option>`;
        });
      }
    };

  } catch (err) {
    console.error("Could not load states:", err);
  }
}

/* ---------------- CROP PREDICTION ---------------- */
qs("#predictCropBtn").onclick = async () => {
  const payload = {
    state: qs("#state").value,
    district: qs("#district").value,
    N: Number(qs("#N").value),
    P: Number(qs("#P").value),
    K: Number(qs("#K").value),
    temperature: Number(qs("#temperature").value),
    humidity: Number(qs("#humidity").value),
    ph: Number(qs("#ph").value),
    rainfall: Number(qs("#rainfall").value)
  };

  try {
    const res = await fetch(`${API_BASE}/predict_crop`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (res.ok) {
      qs("#cropResult").innerHTML = `
        <div class="result-card">
          🌾 Recommended Crop: <strong>${data.crop}</strong>
        </div>`;
    } else {
      qs("#cropResult").textContent = "Error: " + (data.error || "Prediction failed");
    }

  } catch {
    qs("#cropResult").textContent = "Server unreachable.";
  }
};

/* ---------------- FERTILIZER PREDICTION ---------------- */
qs("#predictFertBtn").onclick = async () => {
  const payload = {
    crop: qs("#f_crop").value,
    soil_type: qs("#f_soil").value,
    N: Number(qs("#f_N").value),
    P: Number(qs("#f_P").value),
    K: Number(qs("#f_K").value),
    moisture: Number(qs("#f_moisture").value),
    temperature: Number(qs("#f_temperature").value),
    humidity: Number(qs("#f_humidity").value)
  };

  try {
    const res = await fetch(`${API_BASE}/predict_fertilizer`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (res.ok) {
      qs("#fertResult").innerHTML = `
        <div class="result-card">
          🧪 Recommended Fertilizer: <strong>${data.fertilizer}</strong>
        </div>`;
    } else {
      qs("#fertResult").textContent = "Error: " + (data.error || "Prediction failed");
    }

  } catch {
    qs("#fertResult").textContent = "Server unreachable.";
  }
};

/* ---------------- SAMPLE AUTO-FILL ---------------- */
qs("#btnSamples").onclick = () => {
  qs("#N").value = 90;
  qs("#P").value = 42;
  qs("#K").value = 43;
  qs("#ph").value = 6.5;
  qs("#temperature").value = 28;
  qs("#humidity").value = 75;
  qs("#rainfall").value = 220;

  qs("#f_crop").value = "Maize";
  qs("#f_soil").value = "Loamy";
  qs("#f_N").value = 80;
  qs("#f_P").value = 30;
  qs("#f_K").value = 40;
  qs("#f_moisture").value = 35;
  qs("#f_temperature").value = 30;
  qs("#f_humidity").value = 60;
};

/* ---------------- INIT ---------------- */
loadMeta();
loadStateDistricts();
