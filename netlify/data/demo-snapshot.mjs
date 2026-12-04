export default {
  "overview": {
    "total": 7043,
    "churned": 1869,
    "churnRate": 0.2653698707936959,
    "highRisk": 569,
    "active": 5174,
    "monthly": 64.76169246059918,
    "model": "XGBoost",
    "segments": {
      "Contract": [
        {
          "label": "Month-to-month",
          "rate": 0.4270967741935484,
          "count": 3875
        },
        {
          "label": "One year",
          "rate": 0.11269517990495587,
          "count": 1473
        },
        {
          "label": "Two year",
          "rate": 0.02831858407079646,
          "count": 1695
        }
      ],
      "Tenure": [
        {
          "label": "0–12 mo",
          "rate": 0.47438243366880145,
          "count": 2186
        },
        {
          "label": "13–24 mo",
          "rate": 0.287109375,
          "count": 1024
        },
        {
          "label": "25–48 mo",
          "rate": 0.2038895859473024,
          "count": 1594
        },
        {
          "label": "49–72 mo",
          "rate": 0.09513175524787852,
          "count": 2239
        }
      ],
      "Monthly charges": [
        {
          "label": "$0–40",
          "rate": 0.11643090315560392,
          "count": 1838
        },
        {
          "label": "$41–70",
          "rate": 0.23921085080147966,
          "count": 1622
        },
        {
          "label": "$71–100",
          "rate": 0.3782170831779187,
          "count": 2681
        },
        {
          "label": "Over $100",
          "rate": 0.2804878048780488,
          "count": 902
        }
      ],
      "Payment method": [
        {
          "label": "Bank transfer (automatic)",
          "rate": 0.16709844559585493,
          "count": 1544
        },
        {
          "label": "Credit card (automatic)",
          "rate": 0.15243101182654403,
          "count": 1522
        },
        {
          "label": "Electronic check",
          "rate": 0.4528541226215645,
          "count": 2365
        },
        {
          "label": "Mailed check",
          "rate": 0.19106699751861042,
          "count": 1612
        }
      ]
    },
    "customers": [
      {
        "customerID": "7577-SWIFR",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 89.25,
        "risk": 0.9456751942634583
      },
      {
        "customerID": "1941-HOSAM",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 90.1,
        "risk": 0.9456751942634583
      },
      {
        "customerID": "4273-MBHYA",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 89.35,
        "risk": 0.9456751942634583
      },
      {
        "customerID": "1628-BIZYP",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 85.0,
        "risk": 0.9456751942634583
      },
      {
        "customerID": "4912-PIGUY",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 84.6,
        "risk": 0.9427423477172852
      },
      {
        "customerID": "7439-DKZTW",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 80.55,
        "risk": 0.9348368644714355
      },
      {
        "customerID": "2018-QKYGT",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 81.05,
        "risk": 0.9348368644714355
      },
      {
        "customerID": "0021-IKXGC",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 72.1,
        "risk": 0.9260532259941101
      },
      {
        "customerID": "9603-OAIHC",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 70.05,
        "risk": 0.9260532259941101
      },
      {
        "customerID": "5542-TBBWB",
        "Contract": "Month-to-month",
        "tenure": 1,
        "MonthlyCharges": 69.9,
        "risk": 0.9260532259941101
      }
    ],
    "metrics": [
      {
        "name": "Logistic Regression",
        "validationF1": 0.6226361181853148,
        "accuracy": 0.7459190915542938,
        "precision": 0.5140845070422535,
        "recall": 0.7807486631016043,
        "f1": 0.6199575371549894,
        "auc": 0.8303895734842025
      },
      {
        "name": "Random Forest",
        "validationF1": 0.6110142934205286,
        "accuracy": 0.7629524485450674,
        "precision": 0.5432900432900433,
        "recall": 0.6711229946524064,
        "f1": 0.6004784688995215,
        "auc": 0.8278836962980186
      },
      {
        "name": "XGBoost",
        "validationF1": 0.6281108460257868,
        "accuracy": 0.7572746628814763,
        "precision": 0.53125,
        "recall": 0.7272727272727273,
        "f1": 0.6139954853273137,
        "auc": 0.833618796662275
      }
    ],
    "testCount": 1409
  },
  "profiles": {
    "0021-IKXGC": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 72.1,
      "TotalCharges": 72.1
    },
    "7439-DKZTW": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 80.55,
      "TotalCharges": 80.55
    },
    "2018-QKYGT": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 81.05,
      "TotalCharges": 81.05
    },
    "9603-OAIHC": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 70.05,
      "TotalCharges": 70.05
    },
    "5542-TBBWB": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 69.9,
      "TotalCharges": 69.9
    },
    "7577-SWIFR": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 89.25,
      "TotalCharges": 89.25
    },
    "1941-HOSAM": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 90.1,
      "TotalCharges": 90.1
    },
    "4273-MBHYA": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 89.35,
      "TotalCharges": 89.35
    },
    "4912-PIGUY": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 84.6,
      "TotalCharges": 84.6
    },
    "1628-BIZYP": {
      "Contract": "Month-to-month",
      "InternetService": "Fiber optic",
      "PaymentMethod": "Electronic check",
      "TechSupport": "No",
      "PaperlessBilling": "Yes",
      "tenure": 1,
      "MonthlyCharges": 85.0,
      "TotalCharges": 85.0
    }
  }
};
