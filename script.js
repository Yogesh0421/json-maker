const keyInput = document.getElementById("keyInput");
const valueInput = document.getElementById("valueInput");
const addBtn = document.getElementById("addBtn");
const output = document.getElementById("jsonOutput");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const dataType = document.getElementById("dataType");

// Nested builder elements
const nestedBuilder = document.getElementById("nestedBuilder");
const nestedTitle = document.getElementById("nestedTitle");
const nestedPreview = document.getElementById("nestedPreview");
const addNestedItem = document.getElementById("addNestedItem");
const saveNested = document.getElementById("saveNested");
const cancelNested = document.getElementById("cancelNested");
const nestedKeyInput = document.getElementById("nestedKey");
const nestedValueInput = document.getElementById("nestedValue");

let jsonData = {};
let nestedData = null;
let nestedType = null;
let currentKey = null;

// --- Auto Type Detection ---
function detectType(value) {
  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;
  if (!isNaN(value) && value.trim() !== "") return Number(value);
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed === "object") return parsed;
  } catch {}
  return value;
}

// --- Main Add Button ---
addBtn.addEventListener("click", () => {
  const key = keyInput.value.trim();
  const value = valueInput.value.trim();
  const type = dataType.value;

  if (!key) return alert("Please enter a key!");

  // Simple key-value pair
  if (type === "pair") {
    jsonData[key] = detectType(value);
    updateOutput();
    keyInput.value = valueInput.value = "";
  }

  // Object or Array mode — open nested builder immediately
  else if (type === "array" || type === "object") {
    openNestedBuilder(type, key);
  }
});

const clearInputBtn = document.getElementById("clearInputBtn");

clearInputBtn.addEventListener("click", () => {
  keyInput.value = "";
  valueInput.value = "";
  dataType.value = "pair"; // reset back to default
});


// --- Auto-open nested builder when selecting object/array ---
dataType.addEventListener("change", () => {
  const selected = dataType.value;
  const key = keyInput.value.trim();
  if ((selected === "object" || selected === "array") && key) {
    openNestedBuilder(selected, key);
  }
});

function openNestedBuilder(type, key) {
  nestedBuilder.classList.remove("hidden");
  nestedType = type;
  currentKey = key;
  nestedData = type === "array" ? [] : {};
  nestedTitle.textContent = `Building ${type.toUpperCase()} for key: "${key}"`;
  nestedPreview.textContent = type === "array" ? "[]" : "{}";

  // Hide key input for array
  nestedKeyInput.style.display = type === "object" ? "block" : "none";
}

// --- Add nested items ---
addNestedItem.addEventListener("click", () => {
  const nestedVal = nestedValueInput.value.trim();

  if (nestedType === "array") {
    if (!nestedVal) return alert("Enter a value for the array!");
    nestedData.push(detectType(nestedVal));
  } else if (nestedType === "object") {
    const nestedKey = nestedKeyInput.value.trim();
    if (!nestedKey) return alert("Enter a key for the nested object!");
    nestedData[nestedKey] = detectType(nestedVal);
  }

  updateNestedPreview();
  nestedKeyInput.value = "";
  nestedValueInput.value = "";
});

// --- Save nested data ---
saveNested.addEventListener("click", () => {
  jsonData[currentKey] = nestedData;
  updateOutput();
  exitNestedMode();
});

cancelNested.addEventListener("click", exitNestedMode);

function exitNestedMode() {
  nestedBuilder.classList.add("hidden");
  nestedData = null;
  nestedType = null;
  currentKey = null;
  nestedKeyInput.value = "";
  nestedValueInput.value = "";
  nestedPreview.textContent = "{}";
}

function updateOutput() {
  output.textContent = JSON.stringify(jsonData, null, 2);
}

function updateNestedPreview() {
  // Array → show inline, Object → show formatted
  if (nestedType === "array") {
    nestedPreview.textContent = JSON.stringify(nestedData);
  } else {
    nestedPreview.textContent = JSON.stringify(nestedData, null, 2);
  }
}

// --- Utility buttons ---
copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(output.textContent);
  alert("✅ JSON copied to clipboard!");
});

downloadBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "data.json";
  link.click();
});

clearBtn.addEventListener("click", () => {
  jsonData = {};
  updateOutput();
});
