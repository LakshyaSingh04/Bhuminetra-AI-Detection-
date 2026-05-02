import joblib
import pandas as pd

# Load saved model
TABULAR_MODEL_PATH = "models/tabular_model.pkl"
tabular_model = joblib.load(TABULAR_MODEL_PATH)

def predict_tabular(input_dict):
    df = pd.DataFrame([input_dict])
    prediction = tabular_model.predict(df)
    return int(prediction[0])
