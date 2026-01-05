let map, projectMarker, costChart;

/* ================= CITY DATA ================= */
const cities = {
  hyderabad: {
    lat: 17.385,
    lng: 78.4867,
    climate: "☀️ Hot-dry climate: Fly ash bricks recommended."
  },
  chennai: {
    lat: 13.0827,
    lng: 80.2707,
    climate: "⚠️ Coastal climate: PPC cement & corrosion-resistant steel."
  },
  bangalore: {
    lat: 12.9716,
    lng: 77.5946,
    climate: "🌧️ Moderate rainfall: AAC blocks & good drainage."
  }
};

/* ================= MAP ================= */
function initMap() {
  const c = cities.hyderabad;

  map = new google.maps.Map(document.getElementById("map"), {
    center: c,
    zoom: 12
  });

  projectMarker = new google.maps.Marker({
    position: c,
    map,
    icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png"
  });

  addSuppliers(c.lat, c.lng);
}

function updateCity() {
  const city = document.getElementById("city").value;
  const c = cities[city];

  map.setCenter(c);
  projectMarker.setPosition(c);
  document.getElementById("climateWarning").innerText = c.climate;

  addSuppliers(c.lat, c.lng);
}

function addSuppliers(lat, lng) {
  new google.maps.Marker({
    position: { lat: lat + 0.01, lng: lng + 0.01 },
    map,
    icon: "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
  });
  new google.maps.Marker({
    position: { lat: lat - 0.01, lng: lng - 0.01 },
    map,
    icon: "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
  });
  new google.maps.Marker({
    position: { lat: lat + 0.015, lng: lng - 0.012 },
    map,
    icon: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png"
  });
}

/* ================= CALCULATION ================= */
function calculateAll() {
  const l = Number(document.getElementById("length").value);
  const w = Number(document.getElementById("width").value);
  const f = Number(document.getElementById("floors").value);
  const b = Number(document.getElementById("budget").value);

  if (l <= 0 || w <= 0 || f <= 0) {
    alert("Please enter valid Length, Width and Floors");
    return;
  }

  const area = l * w * f * 10.764;

  const cement = area * 0.4;
  const steel = area * 3.5;
  const sand = area * 0.018;
  const agg = area * 0.036;

  const cementCost = cement * 400;
  const steelCost = steel * 60;
  const sandCost = sand * 1200;
  const aggCost = agg * 1000;

  const total = cementCost + steelCost + sandCost + aggCost;

  document.getElementById("materialResult").innerHTML =
    `Cement: ${cement.toFixed(0)} bags<br>
     Steel: ${steel.toFixed(0)} kg<br>
     Sand: ${sand.toFixed(2)} m³<br>
     Aggregate: ${agg.toFixed(2)} m³`;

  document.getElementById("totalCost").innerText = `₹${Math.round(total)}`;

  if (b > 0) {
    const diff = b - total;
    document.getElementById("budgetResult").innerText =
      diff >= 0
        ? `Within Budget ✔ Savings ₹${Math.round(diff)}`
        : `Over Budget ❌ Extra ₹${Math.round(Math.abs(diff))}`;
  } else {
    document.getElementById("budgetResult").innerText =
      "Enter budget to compare";
  }

  const greenCount = [
    flyash.checked,
    aac.checked,
    solar.checked,
    rainwater.checked,
    lowvoc.checked
  ].filter(Boolean).length;

  let rating = "Basic";
  if (greenCount >= 4) rating = "Excellent";
  else if (greenCount >= 3) rating = "Very Good";
  else if (greenCount >= 2) rating = "Good";

  document.getElementById("greenRating").innerText = rating;

  updateKPIs(total, rating, greenCount * 8);

  drawChart(cementCost, steelCost, sandCost, aggCost);

  window.boqData = { cement, steel, sand, agg, total };

  showMaterialRecommendations(document.getElementById("city").value);
}

/* ================= KPI ================= */
function updateKPIs(totalCost, rating, carbonPercent) {
  document.getElementById("kpiCost").innerText = "₹" + Math.round(totalCost);
  document.getElementById("kpiRating").innerText = rating;
  document.getElementById("kpiCarbon").innerText = carbonPercent + "%";
}

/* ================= CHART ================= */
function drawChart(c, s, sa, a) {
  if (costChart) costChart.destroy();

  costChart = new Chart(document.getElementById("costChart"), {
    type: "doughnut",
    data: {
      labels: ["Cement", "Steel", "Sand", "Aggregate"],
      datasets: [{
        data: [c, s, sa, a],
        backgroundColor: ["#e53935", "#3949ab", "#f9a825", "#6d4c41"]
      }]
    }
  });
}

/* ================= MATERIAL RECOMMENDATIONS ================= */
function showMaterialRecommendations(city) {
  const list = document.getElementById("materialSuggestions");
  list.innerHTML = "";

  const data = {
    hyderabad: ["Fly ash bricks", "M-Sand", "OPC 53"],
    chennai: ["PPC cement", "Corrosion-resistant steel"],
    bangalore: ["AAC blocks", "M-Sand"]
  };

  data[city].forEach(item => {
    const li = document.createElement("li");
    li.innerText = item;
    list.appendChild(li);
  });
}

/* ================= BOQ ================= */
function downloadBOQ() {
  if (!window.boqData) {
    alert("Please calculate estimation first");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // ===== FONT FIX (IMPORTANT – prevents spaced text bug) =====
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  let y = 20;

  // ===== TITLE =====
  doc.setFontSize(16);
  doc.text("BUILDWISE – BILL OF QUANTITIES (BOQ)", 20, y);
  y += 12;

  // ===== PROJECT SUMMARY =====
  doc.setFontSize(11);
  doc.text("Project Summary", 20, y);
  y += 8;

  doc.setFontSize(10);
  doc.text("Estimated Total Cost: Rs. " + Math.round(window.boqData.total), 20, y);
  y += 6;

  // ===== MATERIAL TABLE HEADER =====
  y += 6;
  doc.setFontSize(11);
  doc.text("Material Quantity Table", 20, y);
  y += 6;

  doc.setFontSize(10);
  doc.text("Material", 20, y);
  doc.text("Quantity", 90, y);
  doc.text("Unit", 140, y);
  y += 3;

  doc.line(20, y, 190, y);
  y += 6;

  // ===== TABLE ROWS =====
  doc.text("Cement", 20, y);
  doc.text(window.boqData.cement.toFixed(0), 90, y);
  doc.text("Bags", 140, y);
  y += 6;

  doc.text("Steel", 20, y);
  doc.text(window.boqData.steel.toFixed(0), 90, y);
  doc.text("Kg", 140, y);
  y += 6;

  doc.text("Sand", 20, y);
  doc.text(window.boqData.sand.toFixed(2), 90, y);
  doc.text("m³", 140, y);
  y += 6;

  doc.text("Aggregate", 20, y);
  doc.text(window.boqData.agg.toFixed(2), 90, y);
  doc.text("m³", 140, y);
  y += 10;

  // ===== GREEN RATING =====
  doc.setFontSize(11);
  doc.text("Green Building Rating", 20, y);
  y += 6;

  doc.setFontSize(10);
  let greenRating = document.getElementById("greenRating").innerText || "Basic";

  doc.text("Rating: " + greenRating, 20, y);
  y += 8;

  // ===== CARBON SUMMARY =====
  doc.setFontSize(11);
  doc.text("Carbon Footprint Summary", 20, y);
  y += 6;

  doc.setFontSize(10);
  const carbonText = document.getElementById("kpiCarbon").innerText || "0%";

  doc.text("Estimated Carbon Reduction: " + carbonText, 20, y);
  y += 10;

  // ===== FOOTER =====
  doc.setFontSize(9);
  doc.text(
    "Generated by BuildWise – Smart Construction Planning Platform",
    20,
    285
  );

  // ===== SAVE PDF =====
  doc.save("BuildWise_BOQ.pdf");
}
