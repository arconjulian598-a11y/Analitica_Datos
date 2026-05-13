/* ═══════════════════ ChurnGuard — Frontend JS ═══════════════════ */
const API = window.location.origin;

// ── State ────────────────────────────────────────────────────────────────────
let appInfo = null;
let selectedModelIndividual = "logistic_regression";
let selectedModelBatch = "logistic_regression";

// ── Default values for form fields ───────────────────────────────────────────
const DEFAULT_VALUES = {
    credit_score: 650, geography: 0, gender: 1, age: 35, tenure: 5,
    balance: 76000, num_of_products: 1, has_cr_card: 1,
    is_active_member: 1, estimated_salary: 50000,
};
const FIELD_LABELS = {
    credit_score: "Puntaje Crediticio",
    geography: "Geografía",
    gender: "Género",
    age: "Edad",
    tenure: "Antigüedad (años)",
    balance: "Balance ($)",
    num_of_products: "Nro. Productos",
    has_cr_card: "Tiene Tarjeta",
    is_active_member: "Miembro Activo",
    estimated_salary: "Salario Estimado ($)",
};
const SELECT_FIELDS = {
    geography: { 0: "España", 1: "Francia", 2: "Alemania" },
    gender: { 0: "Femenino", 1: "Masculino" },
    has_cr_card: { 0: "No", 1: "Sí" },
    is_active_member: { 0: "No", 1: "Sí" },
};

// ── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    initModelToggles();
    initUpload();
    loadInfo();
    loadMetrics();
    document.getElementById("predict-form").addEventListener("submit", handlePredict);
    document.getElementById("btn-predict-batch").addEventListener("click", handleBatchPredict);
    document.getElementById("btn-download-sample").addEventListener("click", downloadSample);
});

// ── Navbar ───────────────────────────────────────────────────────────────────
function initNavbar() {
    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");
    toggle.addEventListener("click", () => links.classList.toggle("open"));

    // Scroll spy
    window.addEventListener("scroll", () => {
        document.querySelector(".navbar").classList.toggle("scrolled", window.scrollY > 50);
        const sections = document.querySelectorAll("section[id]");
        let current = "";
        sections.forEach(s => {
            if (window.scrollY >= s.offsetTop - 200) current = s.id;
        });
        document.querySelectorAll(".nav-link").forEach(l => {
            l.classList.toggle("active", l.dataset.section === current);
        });
    });

    // Close mobile menu on link click
    document.querySelectorAll(".nav-link").forEach(l => {
        l.addEventListener("click", () => links.classList.remove("open"));
    });
}

// ── Model Toggles ────────────────────────────────────────────────────────────
function initModelToggles() {
    document.querySelectorAll("#model-toggle-individual .model-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#model-toggle-individual .model-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedModelIndividual = btn.dataset.model;
        });
    });
    document.querySelectorAll("#model-toggle-batch .model-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#model-toggle-batch .model-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedModelBatch = btn.dataset.model;
        });
    });
}

// ── Load API Info & build form ───────────────────────────────────────────────
async function loadInfo() {
    try {
        const res = await fetch(`${API}/api/info`);
        appInfo = await res.json();
        buildForm(appInfo.features);
    } catch {
        document.getElementById("form-fields").innerHTML = '<p class="loading-text">Error al conectar con el backend.</p>';
    }
}

function buildForm(features) {
    const container = document.getElementById("form-fields");
    container.innerHTML = "";
    features.forEach(f => {
        const div = document.createElement("div");
        div.className = "form-group";
        const label = FIELD_LABELS[f] || f;
        if (SELECT_FIELDS[f]) {
            const opts = Object.entries(SELECT_FIELDS[f]).map(([v, t]) =>
                `<option value="${v}" ${v == DEFAULT_VALUES[f] ? "selected" : ""}>${t}</option>`
            ).join("");
            div.innerHTML = `<label for="field-${f}">${label}</label><select id="field-${f}" name="${f}">${opts}</select>`;
        } else {
            div.innerHTML = `<label for="field-${f}">${label}</label><input type="number" step="any" id="field-${f}" name="${f}" value="${DEFAULT_VALUES[f] ?? 0}">`;
        }
        container.appendChild(div);
    });
}

// ── Individual Prediction ────────────────────────────────────────────────────
async function handlePredict(e) {
    e.preventDefault();
    const btn = document.getElementById("btn-predict");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Prediciendo...';

    const features = {};
    appInfo.features.forEach(f => {
        features[f] = parseFloat(document.getElementById(`field-${f}`).value);
    });

    try {
        const res = await fetch(`${API}/api/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: selectedModelIndividual, features }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        showResult(data);
    } catch (err) {
        alert("Error: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span class="btn-icon">⚡</span> Predecir';
    }
}

function showResult(data) {
    const card = document.getElementById("result-card");
    const body = document.getElementById("result-body");
    const isChurn = data.prediction === 1;
    const cls = isChurn ? "abandona" : "se-queda";
    const icon = isChurn ? "🔴" : "🟢";
    const pSQ = (data.probability_se_queda * 100).toFixed(1);
    const pAB = (data.probability_abandona * 100).toFixed(1);

    body.innerHTML = `
        <div class="result-badge ${cls}">${icon} ${data.label}</div>
        <div class="result-probas">
            <div class="proba-item">
                <div class="proba-label">Se Queda</div>
                <div class="proba-value" style="color:var(--success)">${pSQ}%</div>
                <div class="proba-bar"><div class="proba-bar-fill green" style="width:${pSQ}%"></div></div>
            </div>
            <div class="proba-item">
                <div class="proba-label">Abandona</div>
                <div class="proba-value" style="color:var(--danger)">${pAB}%</div>
                <div class="proba-bar"><div class="proba-bar-fill red" style="width:${pAB}%"></div></div>
            </div>
        </div>
        <p style="margin-top:16px;font-size:0.82rem;color:var(--text-muted)">Modelo: ${data.model === "neural_network" ? "Red Neuronal (MLP)" : "Regresión Logística"}</p>
    `;
    card.style.display = "block";
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ── Upload CSV ───────────────────────────────────────────────────────────────
function initUpload() {
    const zone = document.getElementById("upload-zone");
    const input = document.getElementById("csv-file");

    zone.addEventListener("click", () => input.click());
    zone.addEventListener("dragover", e => { e.preventDefault(); zone.classList.add("dragover"); });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
    zone.addEventListener("drop", e => {
        e.preventDefault(); zone.classList.remove("dragover");
        if (e.dataTransfer.files.length) { input.files = e.dataTransfer.files; handleFileSelect(); }
    });
    input.addEventListener("change", handleFileSelect);
}

function handleFileSelect() {
    const file = document.getElementById("csv-file").files[0];
    if (!file) return;
    document.getElementById("file-info").style.display = "block";
    document.getElementById("file-info").textContent = `📎 ${file.name} (${(file.size/1024).toFixed(1)} KB)`;
    document.getElementById("btn-predict-batch").disabled = false;
}

// ── Batch Predict ────────────────────────────────────────────────────────────
async function handleBatchPredict() {
    const file = document.getElementById("csv-file").files[0];
    if (!file) return;
    const btn = document.getElementById("btn-predict-batch");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Procesando...';

    const fd = new FormData();
    fd.append("file", file);
    fd.append("model", selectedModelBatch);

    try {
        const res = await fetch(`${API}/api/predict-batch`, { method: "POST", body: fd });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        showBatchResults(data);
    } catch (err) {
        alert("Error: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span class="btn-icon">🚀</span> Predecir Lote';
    }
}

function showBatchResults(data) {
    const section = document.getElementById("batch-results");
    section.style.display = "block";
    document.getElementById("batch-count").textContent = `${data.predictions.length} registros`;

    // Table
    const thead = document.querySelector("#batch-table thead");
    const tbody = document.querySelector("#batch-table tbody");
    thead.innerHTML = `<tr><th>#</th><th>Predicción</th><th>P(Se Queda)</th><th>P(Abandona)</th></tr>`;
    tbody.innerHTML = data.predictions.map(r => {
        const cls = r.prediction === 1 ? "abandona" : "se-queda";
        return `<tr>
            <td>${r.index + 1}</td>
            <td><span class="label-badge ${cls}">${r.label}</span></td>
            <td>${(r.probability_se_queda * 100).toFixed(1)}%</td>
            <td>${(r.probability_abandona * 100).toFixed(1)}%</td>
        </tr>`;
    }).join("");

    // Batch metrics
    const metricsSection = document.getElementById("batch-metrics-section");
    if (data.batch_metrics) {
        metricsSection.style.display = "block";
        const m = data.batch_metrics;
        document.getElementById("batch-metrics-row").innerHTML = buildMetricCards(m);
        if (m.cm_image) {
            document.getElementById("cm-batch-img").src = m.cm_image + "?t=" + Date.now();
        }
    } else {
        metricsSection.style.display = "none";
    }

    section.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ── Download Sample CSV ──────────────────────────────────────────────────────
function downloadSample() {
    const headers = ["credit_score","geography","gender","age","tenure","balance","num_of_products","has_cr_card","is_active_member","estimated_salary","target"];
    const rows = [
        [650,0,1,35,5,76000,1,1,1,50000,0],
        [500,2,0,55,2,120000,3,0,0,80000,1],
        [720,1,1,28,8,45000,2,1,1,65000,0],
        [400,0,0,60,1,200000,4,0,0,30000,1],
        [580,1,1,42,4,98000,1,1,0,72000,0],
    ];
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ejemplo_churn.csv";
    a.click();
}

// ── Load Metrics ─────────────────────────────────────────────────────────────
async function loadMetrics() {
    try {
        const res = await fetch(`${API}/api/metrics`);
        const data = await res.json();
        renderMetricsOverview(data);
        renderTrainingResults(data);
        renderComparison(data);
    } catch {
        document.getElementById("metrics-overview-content").innerHTML = '<p class="loading-text">Conecta el backend para ver métricas.</p>';
    }
}

function renderMetricsOverview(data) {
    const container = document.getElementById("metrics-overview-content");
    const lr = data.logistic_regression;
    const nn = data.neural_network;
    container.innerHTML = `
        <div class="metrics-row">
            <div class="metric-card"><div class="metric-label">Acc. R.L.</div><div class="metric-value ${lr.accuracy >= 0.75 ? 'good' : 'warn'}">${(lr.accuracy*100).toFixed(1)}%</div></div>
            <div class="metric-card"><div class="metric-label">F1 R.L.</div><div class="metric-value ${lr.f1 >= 0.5 ? 'good' : 'warn'}">${(lr.f1*100).toFixed(1)}%</div></div>
            <div class="metric-card"><div class="metric-label">Acc. R.N.</div><div class="metric-value ${nn.accuracy >= 0.75 ? 'good' : 'warn'}">${(nn.accuracy*100).toFixed(1)}%</div></div>
            <div class="metric-card"><div class="metric-label">F1 R.N.</div><div class="metric-value ${nn.f1 >= 0.5 ? 'good' : 'warn'}">${(nn.f1*100).toFixed(1)}%</div></div>
        </div>
    `;
}

function buildMetricCards(m) {
    return `<div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Accuracy</div><div class="metric-value ${m.accuracy>=0.75?'good':'warn'}">${(m.accuracy*100).toFixed(1)}%</div></div>
        <div class="metric-card"><div class="metric-label">Precision</div><div class="metric-value ${m.precision>=0.5?'good':'warn'}">${(m.precision*100).toFixed(1)}%</div></div>
        <div class="metric-card"><div class="metric-label">Recall</div><div class="metric-value ${m.recall>=0.5?'good':'warn'}">${(m.recall*100).toFixed(1)}%</div></div>
        <div class="metric-card"><div class="metric-label">F1</div><div class="metric-value ${m.f1>=0.5?'good':'warn'}">${(m.f1*100).toFixed(1)}%</div></div>
    </div>`;
}

function renderTrainingResults(data) {
    const container = document.getElementById("training-results");
    container.innerHTML = ["logistic_regression", "neural_network"].map(key => {
        const m = data[key];
        const name = key === "logistic_regression" ? "📈 Regresión Logística" : "🧠 Red Neuronal (MLP)";
        const cm = m.confusion_matrix || [[0,0],[0,0]];
        return `<div class="model-result-card">
            <h3>${name}</h3>
            ${buildMetricCards(m)}
            <div class="cm-container">
                <h4>Matriz de Confusión</h4>
                <div class="cm-grid">
                    <div class="cm-cell cm-header"></div>
                    <div class="cm-cell cm-header">Pred: Queda</div>
                    <div class="cm-cell cm-header">Pred: Abandona</div>
                    <div class="cm-cell cm-header">Real: Queda</div>
                    <div class="cm-cell ${cm[0][0]>cm[0][1]?'cm-value-high':'cm-value-low'}">${cm[0][0]}</div>
                    <div class="cm-cell ${cm[0][1]<cm[0][0]?'cm-value-low':'cm-value-high'}">${cm[0][1]}</div>
                    <div class="cm-cell cm-header">Real: Abandona</div>
                    <div class="cm-cell ${cm[1][0]<cm[1][1]?'cm-value-low':'cm-value-high'}">${cm[1][0]}</div>
                    <div class="cm-cell ${cm[1][1]>cm[1][0]?'cm-value-high':'cm-value-low'}">${cm[1][1]}</div>
                </div>
            </div>
        </div>`;
    }).join("");
}

function renderComparison(data) {
    const lr = data.logistic_regression;
    const nn = data.neural_network;
    const metrics = ["accuracy", "precision", "recall", "f1"];
    const container = document.getElementById("comparison-bars");
    container.innerHTML = metrics.map(m => `
        <div class="comp-row">
            <div class="comp-label">${m}</div>
            <div class="comp-bars">
                <div class="comp-bar-wrap"><div class="comp-bar lr" style="width:${(lr[m]*100).toFixed(0)}%">${(lr[m]*100).toFixed(1)}%</div></div>
                <div class="comp-bar-wrap"><div class="comp-bar nn" style="width:${(nn[m]*100).toFixed(0)}%">${(nn[m]*100).toFixed(1)}%</div></div>
            </div>
        </div>
    `).join("") + `
        <div class="comp-legend">
            <div class="comp-legend-item"><div class="comp-legend-dot lr"></div> Reg. Logística</div>
            <div class="comp-legend-item"><div class="comp-legend-dot nn"></div> Red Neuronal</div>
        </div>`;
}
