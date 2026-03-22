const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

tabs.forEach((t) => {
  t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.remove("active"));
    panels.forEach((p) => p.classList.remove("show"));
    t.classList.add("active");
    document.getElementById(t.dataset.tab).classList.add("show");
  });
});

const valueInput = document.getElementById("value");
const typeSelect = document.getElementById("type");
const convertBtn = document.getElementById("convertBtn");
const resetBtn = document.getElementById("resetBtn");
const resultEl = document.getElementById("result");
const errorEl = document.getElementById("error");

const historyEl = document.getElementById("history");
const copyHistoryBtn = document.getElementById("copyHistory");
const clearHistoryBtn = document.getElementById("clearHistory");

let history = [];

// NEW CODE - Restore state on page load
window.addEventListener("DOMContentLoaded", () => {
  // Restore converter
  const savedValue = localStorage.getItem("converterValue");
  const savedType = localStorage.getItem("converterType");
  const savedResult = localStorage.getItem("converterResult");
  const savedHistory = localStorage.getItem("converterHistory");
  
  if (savedValue) valueInput.value = savedValue;
  if (savedType) typeSelect.value = savedType;
  if (savedResult) resultEl.textContent = savedResult;
  if (savedHistory) {
    history = JSON.parse(savedHistory);
    renderHistory();
  }
  
  // Restore dilution
  const savedC1 = localStorage.getItem("dilutionC1");
  const savedV1 = localStorage.getItem("dilutionV1");
  const savedC2 = localStorage.getItem("dilutionC2");
  const savedV2 = localStorage.getItem("dilutionV2");
  
  if (savedC1) document.getElementById("c1").value = savedC1;
  if (savedV1) document.getElementById("v1").value = savedV1;
  if (savedC2) document.getElementById("c2").value = savedC2;
  if (savedV2) document.getElementById("v2").value = savedV2;
});

function format(num) {
  return Number.isInteger(num) ? num.toString() : num.toFixed(2);
}

function convert(value, type) {
  switch (type) {
    case "gToKg": return value / 1000;
    case "kgToG": return value * 1000;
    case "mlToL": return value / 1000;
    case "lToMl": return value * 1000;
    case "cToF": return (value * 9) / 5 + 32;
    case "fToC": return ((value - 32) * 5) / 9;
    default: return null;
  }
}

function label(type) {
  switch (type) {
    case "gToKg": return ["grams", "kilograms"];
    case "kgToG": return ["kilograms", "grams"];
    case "mlToL": return ["ml", "liters"];
    case "lToMl": return ["liters", "ml"];
    case "cToF": return ["celsius", "fahrenheit"];
    case "fToC": return ["fahrenheit", "celsius"];
    default: return ["", ""];
  }
}

function renderHistory() {
  if (history.length === 0) {
    historyEl.innerHTML = '<li class="emptyState">No conversions yet</li>';
    return;
  }
  
  historyEl.innerHTML = "";
  history.slice(0, 10).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    historyEl.appendChild(li);
  });
}

convertBtn.addEventListener("click", () => {
  errorEl.textContent = "";
  const raw = valueInput.value;

  if (!raw) {
    errorEl.textContent = "Please enter a value.";
    resultEl.textContent = "Result will show here.";
    return;
  }

  const value = Number(raw);
  const type = typeSelect.value;
  
  // Block negative for grams, ml, liters
  if ((type === "gToKg" || type === "mlToL" || type === "lToMl" || type === "kgToG") && value < 0) {
    errorEl.textContent = "Value cannot be negative for this conversion.";
    resultEl.textContent = "Result will show here.";
    return;
  }
  
  const output = convert(value, type);
  const [fromUnit, toUnit] = label(type);

  const text = `${format(value)} ${fromUnit} equals ${format(output)} ${toUnit}`;
  resultEl.textContent = text;

  history.unshift(text);
  renderHistory();
  
  // Save converter state
  localStorage.setItem("converterValue", raw);
  localStorage.setItem("converterType", type);
  localStorage.setItem("converterResult", text);
  localStorage.setItem("converterHistory", JSON.stringify(history));
});

resetBtn.addEventListener("click", () => {
  valueInput.value = "";
  typeSelect.value = "gToKg";
  errorEl.textContent = "";
  resultEl.textContent = "Result will show here.";
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});

copyHistoryBtn.addEventListener("click", async () => {
  try {
    const text = history.slice(0, 10).join("\n");
    await navigator.clipboard.writeText(text || "No history yet.");
    copyHistoryBtn.textContent = "Copied";
    setTimeout(() => (copyHistoryBtn.textContent = "Copy history"), 900);
  } catch {
    copyHistoryBtn.textContent = "Copy failed";
    setTimeout(() => (copyHistoryBtn.textContent = "Copy history"), 900);
  }
});

// Dilution calculator
const c1 = document.getElementById("c1");
const v1 = document.getElementById("v1");
const c2 = document.getElementById("c2");
const v2 = document.getElementById("v2");

const calcDilution = document.getElementById("calcDilution");
const resetDilution = document.getElementById("resetDilution");
const dilutionResult = document.getElementById("dilutionResult");
const dilutionError = document.getElementById("dilutionError");

function countFilled(values) {
  return values.filter((x) => x !== "" && !Number.isNaN(Number(x))).length;
}

calcDilution.addEventListener("click", () => {
  dilutionError.textContent = "";
  const C1 = c1.value;
  const V1 = v1.value;
  const C2 = c2.value;
  const V2 = v2.value;

  const filled = countFilled([C1, V1, C2, V2]);
  if (filled !== 3) {
    dilutionError.textContent = "Fill exactly three fields. Leave one empty.";
    dilutionResult.textContent = "Answer will show here.";
    return;
  }

  const nC1 = Number(C1);
  const nV1 = Number(V1);
  const nC2 = Number(C2);
  const nV2 = Number(V2);

  // Check for divide by zero
  if ((C1 === "" && nV1 === 0) || (V1 === "" && nC1 === 0) || 
      (C2 === "" && nV2 === 0) || (V2 === "" && nC2 === 0)) {
    dilutionError.textContent = "Cannot divide by zero. Check your values.";
    dilutionResult.textContent = "Answer will show here.";
    return;
  }

  // Save dilution state
  localStorage.setItem("dilutionC1", C1);
  localStorage.setItem("dilutionV1", V1);
  localStorage.setItem("dilutionC2", C2);
  localStorage.setItem("dilutionV2", V2);
  
  if (C1 === "") {
    dilutionResult.textContent = `C1 equals ${format((nC2 * nV2) / nV1)}`;
    return;
  }
  if (V1 === "") {
    dilutionResult.textContent = `V1 equals ${format((nC2 * nV2) / nC1)}`;
    return;
  }
  if (C2 === "") {
    dilutionResult.textContent = `C2 equals ${format((nC1 * nV1) / nV2)}`;
    return;
  }
  if (V2 === "") {
    dilutionResult.textContent = `V2 equals ${format((nC1 * nV1) / nC2)}`;
    return;
  }
});

resetDilution.addEventListener("click", () => {
  c1.value = "";
  v1.value = "";
  c2.value = "";
  v2.value = "";
  dilutionError.textContent = "";
  dilutionResult.textContent = "Answer will show here.";
});

// Press Enter to convert
valueInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    convertBtn.click();
  }
});

// Disable convert button when input is empty
valueInput.addEventListener("input", () => {
  if (valueInput.value.trim() === "") {
    convertBtn.disabled = true;
    convertBtn.style.opacity = "0.5";
    convertBtn.style.cursor = "not-allowed";
  } else {
    convertBtn.disabled = false;
    convertBtn.style.opacity = "1";
    convertBtn.style.cursor = "pointer";
  }
});

// Set initial state
if (valueInput.value.trim() === "") {
  convertBtn.disabled = true;
  convertBtn.style.opacity = "0.5";
  convertBtn.style.cursor = "not-allowed";
}

// Press Enter in dilution fields
[c1, v1, c2, v2].forEach((input) => {
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      calcDilution.click();
    }
  });
});