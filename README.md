# Churn Lens

A telecom churn prediction prototype built with React, Chart.js, FastAPI and PostgreSQL. The included IBM Telco sample contains 7,043 historical records. Its source is [IBM's sample repository](https://github.com/IBM/telco-customer-churn-on-icp4d/blob/master/data/Telco-Customer-Churn.csv).

## Run locally

Requires Python 3.11+, Node 22.12+ (or Node 20.19+), and Docker with Compose.

```bash
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
docker compose up -d --wait
export DATABASE_URL=postgresql://churn:churn-local@127.0.0.1:5434/churn
.venv/bin/uvicorn app:app --host 0.0.0.0 --port 3000
```

Open http://localhost:3000. API documentation is at http://localhost:3000/docs.
Startup trains the models from the included CSV. PostgreSQL stores submitted profiles and scores, and **Export predictions** downloads those records as CSV. The bundled database credentials are for the local demo.

## Demo walkthrough

1. Open **Overview** and change the segment selector to compare observed churn by contract, tenure, monthly charges or payment method.
2. Choose **Assess** next to a historical customer or open **Prediction** to enter a profile. Calculate the risk and review its SHAP effects and suggested follow-up.
3. Open **Model performance** to compare Logistic Regression, Random Forest and XGBoost on the untouched test split.
4. Download the CSV to see the predictions saved by the app.

The model uses eight billing and service features. Blank TotalCharges values are replaced by zero for new historical accounts, and SMOTENC runs only inside fitting folds. The serving classifier is selected by mean cross-validated F1 on the training split. Displayed scores are uncalibrated, and the historical customer review list includes training records. The sample has no event timestamps, so segment charts show historical rates without constructing a time series.
