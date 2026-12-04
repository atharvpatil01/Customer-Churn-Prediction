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

## Deploy the frontend on Netlify

Connect this GitHub repository and deploy from `main`. Leave **Base directory** blank so Netlify runs from the repository root. The root `netlify.toml` builds the React app and publishes `frontend/dist`, which contains the generated `index.html`. For a manual deploy, run the build locally and upload `frontend/dist`.

By default Netlify uses a bundled demo function with a saved evaluation snapshot and simulated scores. Demo CSV exports contain scores from the current page session. To enable live model scoring and persisted prediction history, deploy the FastAPI service separately on a Python host with a PostgreSQL database. Build the frontend there too, since FastAPI mounts its compiled assets. Set `DATABASE_URL` on the Python host to the PostgreSQL connection string. A typical Linux host can use these commands:

```bash
# Build
python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build

# Start
uvicorn app:app --host 0.0.0.0 --port "${PORT:-3000}"
```

Verify that the backend's public HTTPS URL returns JSON at `/api/overview`. Set `CHURN_API_ORIGIN` in Netlify's build environment to that service's origin, for example `https://your-backend.example.com`, and redeploy. The Netlify build then writes a proxy rule for every `/api/*` route, including predictions and CSV exports. For manual deploys, run `node scripts/netlify-api-proxy.mjs` with the same environment variable after the frontend build and before uploading the folder.

## Demo walkthrough

1. Open **Overview** and change the segment selector to compare observed churn by contract, tenure, monthly charges or payment method.
2. Choose **Assess** next to a historical customer or open **Prediction** to enter a profile. Calculate the risk and review its SHAP effects and suggested follow-up.
3. Open **Model performance** to compare Logistic Regression, Random Forest and XGBoost on the untouched test split.
4. Download the CSV to see the predictions saved by the app.

The model uses eight billing and service features. Blank TotalCharges values are replaced by zero for new historical accounts, and SMOTENC runs only inside fitting folds. The serving classifier is selected by mean cross-validated F1 on the training split. Displayed scores are uncalibrated, and the historical customer review list includes training records. The sample has no event timestamps, so segment charts show historical rates without constructing a time series.

## Deploy the backend on Render

Create a Render Blueprint from this repository. `render.yaml` deploys FastAPI from the Dockerfile and supplies the managed PostgreSQL connection as `DATABASE_URL`. Both resources use Render's free plans. Free instances can cold-start and free databases expire, so this configuration is intended for a demo.

When the Render service is healthy, use its HTTPS origin as `CHURN_API_ORIGIN` in Netlify and trigger a new build. The Render URL also serves the dashboard directly.
