from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal
import csv
import io
import os

from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
import psycopg
from psycopg.types.json import Jsonb
from pydantic import BaseModel, Field, model_validator

from model import ChurnModel


class Customer(BaseModel):
    tenure: int = Field(ge=0, le=1200)
    MonthlyCharges: float = Field(ge=0, le=10000)
    TotalCharges: float = Field(ge=0, le=10000000)
    Contract: Literal["Month-to-month", "One year", "Two year"]
    InternetService: Literal["Fiber optic", "DSL", "No"]
    PaymentMethod: Literal["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]
    TechSupport: Literal["Yes", "No", "No internet service"]
    PaperlessBilling: Literal["Yes", "No"]

    @model_validator(mode="after")
    def check_service(self):
        if (self.InternetService == "No") != (self.TechSupport == "No internet service"):
            raise ValueError("Tech support must match the selected internet service.")
        return self


def database():
    return psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=5)


@asynccontextmanager
async def lifespan(app):
    with database() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS predictions (
            id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            created_at timestamptz NOT NULL DEFAULT now(),
            customer jsonb NOT NULL,
            probability double precision NOT NULL,
            model text NOT NULL
        )""")
    app.state.model = ChurnModel()
    app.state.overview = app.state.model.overview()
    yield


app = FastAPI(title="Telco Churn API", lifespan=lifespan)


@app.get("/api/overview")
def overview():
    return app.state.overview


@app.get("/api/customers/{customer_id}")
def customer(customer_id: str):
    values = app.state.model.customer(customer_id)
    if values is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return values


@app.post("/api/predict")
def predict(customer: Customer):
    values = customer.model_dump()
    result = app.state.model.predict(values)
    with database() as conn:
        conn.execute("INSERT INTO predictions (customer, probability, model) VALUES (%s, %s, %s)",
                     (Jsonb(values), result["probability"], result["model"]))
    return result


@app.get("/api/history.csv")
def report():
    with database() as conn:
        rows = conn.execute("SELECT created_at, model, probability, customer FROM predictions ORDER BY id DESC").fetchall()
    output = io.StringIO()
    writer = csv.writer(output)
    fields = list(Customer.model_fields)
    writer.writerow(["created_at", "model", "churn_probability", *fields])
    for created, name, probability, values in rows:
        writer.writerow([created.isoformat(), name, probability, *(values[field] for field in fields)])
    return Response(output.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": 'attachment; filename="churn-predictions.csv"'})


app.mount("/", StaticFiles(directory=Path(__file__).parent / "frontend/dist", html=True), name="dashboard")
