import torch
from your_fusion_model_file import FusionModel, processed_meta_dim, preprocessor, image_transform
from PIL import Image
import io
import numpy as np

# Load trained fusion model
FUSION_MODEL_PATH = "models/fusion_model.pt"
fusion_model = FusionModel(meta_input_dim=processed_meta_dim)
fusion_model.load_state_dict(torch.load(FUSION_MODEL_PATH))
fusion_model.eval()

def predict_fusion(image_bytes, metadata_dict):
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image_transform(image).unsqueeze(0)
    import pandas as pd
    meta_df = pd.DataFrame([metadata_dict])
    meta_processed = preprocessor.transform(meta_df)
    meta_tensor = torch.tensor(meta_processed, dtype=torch.float32)
    with torch.no_grad():
        output = fusion_model(image, meta_tensor)
        _, pred = torch.max(output, 1)
    return int(pred.item())
