from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import pickle

from app.preprocess import transform_text

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
STATIC_DIR = BASE_DIR / "static"
MODELS_DIR = ROOT_DIR / "models"

app = FastAPI(title="SMS Spam Classifier")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Load saved model/vectorizer
with open(MODELS_DIR / "vectorizer.pkl", "rb") as vectorizer_file:
    tfidf = pickle.load(vectorizer_file)

with open(MODELS_DIR / "model.pkl", "rb") as model_file:
    model = pickle.load(model_file)

class SMS(BaseModel):
    message: str

@app.get("/")
def read_root():
    return FileResponse(STATIC_DIR / "index.html")

@app.post("/predict")
def predict_spam(sms: SMS):

    # Step 1: preprocess
    processed_text = transform_text(sms.message)

    # Step 2: vectorize
    vector_input = tfidf.transform([processed_text])

    # Step 3: prediction
    prediction = model.predict(vector_input)[0]

    # Step 4: response
    result = "spam" if prediction == 1 else "ham"

    return {
        "message": sms.message,
        "prediction": result
    }
