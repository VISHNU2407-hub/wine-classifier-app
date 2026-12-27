const COLUMNS = [
  "alcohol", "malic_acid", "ash", "alcalinity_of_ash", "magnesium",
  "total_phenols", "flavanoids", "nonflavanoid_phenols", "proanthocyanins",
  "color_intensity", "hue", "od280/od315_of_diluted_wines", "proline",
];

const SAMPLE = {
  alcohol: 12.33, malic_acid: 1.1, ash: 2.28, alcalinity_of_ash: 16.0,
  magnesium: 101.0, total_phenols: 2.05, flavanoids: 1.09, nonflavanoid_phenols: 0.63,
  proanthocyanins: 0.41, color_intensity: 3.27, hue: 1.25,
  "od280/od315_of_diluted_wines": 1.67, proline: 680.0,
};

const grid = document.getElementById("fields-grid");
COLUMNS.forEach((col, i) => {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.innerHTML = `<label for="f_${i}">${col}</label><input id="f_${i}" type="number" step="any" required />`;
  grid.appendChild(wrap);
});

document.getElementById("sample-btn").addEventListener("click", () => {
  COLUMNS.forEach((col, i) => (document.getElementById(`f_${i}`).value = SAMPLE[col]));
});

const resultBox = document.getElementById("result");
const errorBox = document.getElementById("error");

document.getElementById("predict-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.add("hidden");
  resultBox.classList.add("hidden");

  const values = {};
  for (let i = 0; i < COLUMNS.length; i++) {
    const v = parseFloat(document.getElementById(`f_${i}`).value);
    if (Number.isNaN(v)) {
      errorBox.textContent = `Please enter a valid number for ${COLUMNS[i]}.`;
      errorBox.classList.remove("hidden");
      return;
    }
    values[COLUMNS[i]] = v;
  }

  try {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ values }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`);
    document.getElementById("pred-value").textContent = data.label;
    resultBox.classList.remove("hidden");
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove("hidden");
  }
});
