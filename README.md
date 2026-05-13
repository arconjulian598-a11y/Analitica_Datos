# ChurnGuard - Prediccion de Abandono Bancario con Machine Learning

Aplicacion web de Machine Learning para clasificar clientes bancarios como **Se Queda** o **Abandona** usando un dataset sintetico de Churn Bancario con Regresion Logistica y Red Neuronal.

## Dataset

**Bank Customer Churn** - Dataset sintetico bancario con 1,000 muestras y 10 caracteristicas.

### Por que este dataset?
- Problema bancario real y comprensible
- Clasificacion binaria limpia
- Caracteristicas financieras intuitivas (puntaje crediticio, balance, edad, etc.)
- Tamano manejable para entrenamiento rapido
- Relevancia practica en la industria financiera

### Caracteristicas (Features)

| Feature | Descripcion |
|---------|-------------|
| credit_score | Puntaje crediticio del cliente (350-850) |
| geography | Pais: 0=Espana, 1=Francia, 2=Alemania |
| gender | Genero: 0=Femenino, 1=Masculino |
| age | Edad del cliente |
| tenure | Antiguedad en el banco (anos) |
| balance | Balance de la cuenta ($) |
| num_of_products | Numero de productos bancarios |
| has_cr_card | Tiene tarjeta de credito (0/1) |
| is_active_member | Es miembro activo (0/1) |
| estimated_salary | Salario estimado ($) |

### Clases
- **0 - Se Queda**: Cliente fiel
- **1 - Abandona**: Cliente en riesgo de fuga

## Modelos

### Regresion Logistica
- `max_iter=1000`, `random_state=42`
- Accuracy tipica: ~78%

### Red Neuronal (MLP)
- Capas: `[64, 32]`, activacion `relu`
- Early stopping, `max_iter=500`
- Accuracy tipica: ~78%

## Estructura del Proyecto

```
M3ANALICTICA/
├── backend/
│   └── app.py              # Servidor Flask (API)
├── data/
│   └── bank_churn.csv       # Dataset
├── frontend/
│   ├── index.html           # Pagina principal
│   ├── css/
│   │   └── styles.css       # Estilos
│   ├── js/
│   │   └── app.js           # Logica frontend
│   └── static/              # Archivos estaticos
├── models/
│   ├── logistic_regression.pkl
│   ├── neural_network.pkl
│   ├── scaler.pkl
│   ├── metadata.json
│   ├── lr_metrics.json
│   └── nn_metrics.json
├── notebooks/
│   ├── regresion_logistica.ipynb
│   └── red_neuronal.ipynb
├── train_models.py          # Script de entrenamiento
├── requirements.txt
└── README.md
```

## Instrucciones para Ejecutar

### 1. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 2. Entrenar modelos (opcional, ya estan pre-entrenados)

```bash
python train_models.py
```

### 3. Iniciar el servidor

```bash
python backend/app.py
```

### 4. Abrir en el navegador

```
http://localhost:10000
```

## Uso

### Prediccion Individual
1. Ve a la seccion "Prediccion"
2. Los campos ya tienen valores de ejemplo
3. Selecciona el modelo (Regresion Logistica o Red Neuronal)
4. Haz clic en "Predecir"
5. El resultado muestra la clase (Se Queda/Abandona) y probabilidades

### Prediccion por Lote
1. Ve a la seccion "Lote CSV"
2. Descarga el CSV de ejemplo
3. Sube el archivo (arrastra o clic)
4. Haz clic en "Predecir Lote"
5. Veras la tabla de resultados y metricas (si el CSV incluye columna `target`)

### Ver Metricas
- La seccion "Metricas" muestra accuracy, precision, recall, F1 y matrices de confusion
- La seccion "Inicio" muestra un resumen comparativo

## Tecnologias

- **Backend:** Python, Flask, scikit-learn
- **Frontend:** HTML, CSS, JavaScript (vanilla)
- **ML:** Regresion Logistica, MLP (Red Neuronal)
- **Visualizacion:** Matplotlib, Seaborn

---

*Herramienta de uso academico y educativo. No reemplaza el analisis financiero profesional.*
