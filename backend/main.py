from fastapi import FastAPI, UploadFile
from src.ml_models.tabular_inference import predict_tabular
#from src.ml_models.fusion_inference import predict_fusion

app = FastAPI()

@app.post("/predict_tabular/")
async def tabular_api(data: dict):
    pred = predict_tabular(data)
    return {"prediction": pred}

#@app.post("/predict_fusion/")
async def fusion_api(file: UploadFile, metadata: dict):
    image_bytes = await file.read()
    pred = predict_fusion(image_bytes, metadata)
    return {"prediction": pred}
