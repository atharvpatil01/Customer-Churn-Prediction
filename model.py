from pathlib import Path

import numpy as np
import pandas as pd
import shap
from imblearn.over_sampling import SMOTENC
from imblearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from xgboost import XGBClassifier

ROOT = Path(__file__).resolve().parent
NUMERIC = ["tenure", "MonthlyCharges", "TotalCharges"]
CATEGORIES = {
    "Contract": ["Month-to-month", "One year", "Two year"],
    "InternetService": ["Fiber optic", "DSL", "No"],
    "PaymentMethod": ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
    "TechSupport": ["Yes", "No", "No internet service"],
    "PaperlessBilling": ["Yes", "No"],
}
FEATURES = NUMERIC + list(CATEGORIES)
LABELS = dict(zip(FEATURES, ["Tenure", "Monthly charges", "Total charges", "Contract type",
                            "Internet service", "Payment method", "Tech support", "Paperless billing"]))


class ChurnModel:
    def __init__(self):
        self.data = pd.read_csv(ROOT / "data/telco.csv").drop_duplicates(subset="customerID")
        self.data["TotalCharges"] = pd.to_numeric(self.data.TotalCharges, errors="coerce").fillna(0)
        inputs = self.data[FEATURES]
        target = self.data.Churn.eq("Yes").astype(int)
        train, test, y_train, y_test = train_test_split(inputs, target, test_size=.2, stratify=target, random_state=42)
        models = {
            "Logistic Regression": LogisticRegression(max_iter=1000),
            "Random Forest": RandomForestClassifier(n_estimators=140, min_samples_leaf=8, random_state=42, n_jobs=2),
            "XGBoost": XGBClassifier(n_estimators=130, max_depth=3, learning_rate=.06, random_state=42, n_jobs=2),
        }
        self.metrics = []
        fitted = {}
        for name, estimator in models.items():
            pipeline = Pipeline([
                ("balance", SMOTENC(categorical_features=list(CATEGORIES), random_state=42)),
                ("encode", ColumnTransformer([
                    ("numeric", StandardScaler(), NUMERIC),
                    ("category", OneHotEncoder(categories=list(CATEGORIES.values()), handle_unknown="ignore", sparse_output=False), list(CATEGORIES)),
                ])),
                ("model", estimator),
            ])
            cv = cross_val_score(pipeline, train, y_train, scoring="f1", cv=3).mean()
            pipeline.fit(train, y_train)
            fitted[name] = pipeline
            predicted = pipeline.predict(test)
            scores = pipeline.predict_proba(test)[:, 1]
            self.metrics.append(dict(name=name, validationF1=cv, accuracy=accuracy_score(y_test, predicted),
                                     precision=precision_score(y_test, predicted), recall=recall_score(y_test, predicted),
                                     f1=f1_score(y_test, predicted), auc=roc_auc_score(y_test, scores)))
        self.name = max(self.metrics, key=lambda row: row["validationF1"])["name"]
        self.pipeline = fitted[self.name]
        self.encoder = self.pipeline.named_steps["encode"]
        background = self.encoder.transform(train.sample(100, random_state=42))
        estimator = self.pipeline.named_steps["model"]
        self.explainer = shap.Explainer(estimator.predict_proba, background, algorithm="permutation", seed=42)
        self.feature_groups = NUMERIC + [name for name, levels in CATEGORIES.items() for _ in levels]
        self.scores = self.pipeline.predict_proba(inputs)[:, 1]
        self.test_count = len(test)

    def predict(self, values):
        row = pd.DataFrame([values], columns=FEATURES)
        probability = float(self.pipeline.predict_proba(row)[0, 1])
        explanation = self.explainer(self.encoder.transform(row), max_evals=320, silent=True)
        contributions = dict.fromkeys(FEATURES, 0.)
        for field, effect in zip(self.feature_groups, explanation.values[0, :, 1]):
            contributions[field] += float(effect)
        drivers = [dict(label=LABELS[field], value=values[field], effect=effect)
                   for field, effect in sorted(contributions.items(), key=lambda item: abs(item[1]), reverse=True)]
        return dict(probability=probability, model=self.name, baseline=float(explanation.base_values[0, 1]), drivers=drivers)

    def overview(self):
        data = self.data.assign(churn=self.data.Churn.eq("Yes"), risk=self.scores)
        segments = {}
        bands = np.select([data.tenure <= 12, data.tenure <= 24, data.tenure <= 48],
                          ["0–12 mo", "13–24 mo", "25–48 mo"], default="49–72 mo")
        monthly = pd.cut(data.MonthlyCharges, [0, 40, 70, 100, np.inf], labels=["$0–40", "$41–70", "$71–100", "Over $100"])
        for label, group in [("Contract", data.Contract), ("Tenure", bands), ("Monthly charges", monthly),
                             ("Payment method", data.PaymentMethod)]:
            stats = data.groupby(group, observed=True).churn.agg(["mean", "size"])
            segments[label] = [dict(label=str(key), rate=float(row["mean"]), count=int(row["size"])) for key, row in stats.iterrows()]
        active = data.loc[~data.churn]
        highest = active.nlargest(10, "risk")[["customerID", "Contract", "tenure", "MonthlyCharges", "risk"]]
        return dict(total=len(data), churned=int(data.churn.sum()), churnRate=float(data.churn.mean()),
                    highRisk=int(active.risk.ge(.7).sum()), active=len(active),
                    monthly=float(data.MonthlyCharges.mean()), model=self.name, segments=segments,
                    customers=highest.to_dict("records"), metrics=self.metrics, testCount=self.test_count)

    def customer(self, customer_id):
        match = self.data.loc[self.data.customerID.eq(customer_id), FEATURES]
        return match.iloc[0].to_dict() if len(match) else None
