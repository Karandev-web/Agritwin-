import os
import io
import re
import json
import base64
from typing import Optional, Dict, Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image
import numpy as np

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

SCANNER_API_KEY = os.getenv('SCANNER_API_KEY') or os.getenv('GEMINI_API_KEY')

app = FastAPI(title="AgriTwin AI Crop Scanner Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "crop_scanner", "crop_scanner_cnn_lstm.h5")
CLASS_NAMES_PATH = os.path.join(BASE_DIR, "models", "crop_scanner", "class_names.json")

model = None
class_names = []

# Disease descriptions and agronomic recommendations based on ICAR / IRRI guidelines
DISEASE_KNOWLEDGE: Dict[str, Dict[str, Any]] = {
    "bacterial leaf blight": {
        "display_name": "Bacterial Leaf Blight (Xanthomonas oryzae)",
        "default_severity": "Moderate",
        "description": "Water-soaked to yellowish lesions with wavy margins along leaf tips and blades. Rapid bacterial spread in warm, humid conditions.",
        "recommendations": [
            "Drain standing water from field for 2-3 days to reduce humidity.",
            "Spray Streptocycline @ 1.5g + Copper Oxychloride 50% WP @ 25g in 10L water.",
            "Avoid excess nitrogenous fertilizers (split into 3-4 top dressings).",
            "Maintain clean bunds and eliminate wild grass hosts."
        ]
    },
    "brown spot": {
        "display_name": "Brown Spot (Bipolaris oryzae)",
        "default_severity": "Moderate",
        "description": "Dark brown oval or circular spots with yellow halos across the leaf surface. Often associated with potassium/silicon deficiency.",
        "recommendations": [
            "Spray Mancozeb 75% WP @ 2.5g/L or Hexaconazole 5% EC @ 2ml/L.",
            "Apply Muriate of Potash (MOP) to correct potassium deficiency.",
            "Treat seeds with Carbendazim before next sowing cycle.",
            "Ensure adequate field drainage and soil aeration."
        ]
    },
    "healthy": {
        "display_name": "Healthy Crop (No Disease Detected)",
        "default_severity": "None",
        "description": "Vibrant green foliage with robust chlorophyll and no detectable fungal lesions, bacterial streaks, or insect damage.",
        "recommendations": [
            "Maintain scheduled irrigation according to digital twin moisture level.",
            "Continue balanced N-P-K nutrient application.",
            "Perform weekly routine scouting for early pest or blight vectors."
        ]
    },
    "leaf blast": {
        "display_name": "Leaf Blast (Magnaporthe oryzae)",
        "default_severity": "Severe",
        "description": "Spindle-shaped or diamond-shaped lesions with grayish-white centers and dark reddish-brown borders. Can cause extensive foliar desiccation.",
        "recommendations": [
            "Spray Tricyclazole 75% WP @ 0.6g/L or Isoprothiolane 40% EC @ 1.5ml/L immediately.",
            "Stop further application of urea/nitrogen until leaf lesions turn dark and inactive.",
            "Maintain 2-3 cm shallow water level; avoid severe field drying.",
            "Burn or deeply plow infected stubble post-harvest."
        ]
    },
    "leaf scald": {
        "display_name": "Leaf Scald (Microdochium oryzae)",
        "default_severity": "Moderate",
        "description": "Zonate chevron-shaped lesions starting at leaf tips or margins with alternating light and dark brown bands.",
        "recommendations": [
            "Apply Carbendazim 12% + Mancozeb 63% WP (Saaf) @ 2g/L.",
            "Avoid high plant density; improve canopy airflow.",
            "Balance fertilizer with balanced potash application."
        ]
    },
    "narrow brown spot": {
        "display_name": "Narrow Brown Spot (Cercospora janseana)",
        "default_severity": "Early",
        "description": "Short, narrow, linear brown spots parallel to leaf veins. Typically occurs on maturing rice crops.",
        "recommendations": [
            "Spray Propiconazole 25% EC @ 1ml/L or Tebuconazole 25.9% EC @ 1.5ml/L.",
            "Ensure adequate potash supply to strengthen cell walls.",
            "Harvest promptly once crop reaches 85% maturity."
        ]
    },
    "neck blast": {
        "display_name": "Neck Blast (Pyricularia oryzae)",
        "default_severity": "Severe",
        "description": "Necrotic blackish-brown lesion at the panicle base (neck), causing panicle breakage and empty/chaffy grains.",
        "recommendations": [
            "Emergency spray at 5-10% flowering: Tricyclazole 75% WP @ 0.6g/L or Azoxystrobin + Difenoconazole @ 1ml/L.",
            "Avoid nitrogen top-dressing during heading stage.",
            "Ensure continuous shallow moisture during grain filling."
        ]
    },
    "rice hispa": {
        "display_name": "Rice Hispa (Dicladispa armigera)",
        "default_severity": "Moderate",
        "description": "White parallel streaks on leaves where adults scrape chlorophyll; leaf tips dry and give the crop a whitish, blistered look.",
        "recommendations": [
            "Spray Chlorpyriphos 20% EC @ 2.5ml/L or Quinalphos 25% EC @ 2ml/L.",
            "Sweep field borders with hand nets to eliminate adult spiny beetles.",
            "Clip top 2 inches of seedlings before transplanting if grubs are spotted."
        ]
    },
    "sheath blight": {
        "display_name": "Sheath Blight (Rhizoctonia solani)",
        "default_severity": "Severe",
        "description": "Greenish-gray oval lesions with dark brown borders on lower leaf sheaths near water line; lesions coalesce and rise upward.",
        "recommendations": [
            "Spray Validamycin 3% L @ 2ml/L or Hexaconazole 5% SC @ 2ml/L directing spray towards the base/sheath.",
            "Drain excess water to lower humidity in the lower crop canopy.",
            "Reduce plant density and avoid excess nitrogen."
        ]
    },
    "tungro": {
        "display_name": "Rice Tungro Viral Disease (RTV)",
        "default_severity": "Severe",
        "description": "Yellowish-orange leaf discoloration starting from leaf tips, stunted plant growth, and delayed flowering spread by Green Leafhoppers (GLH).",
        "recommendations": [
            "Control insect vector (Green Leafhopper) immediately using Thiamethoxam 25% WG @ 0.3g/L or Imidacloprid 17.8% SL @ 0.5ml/L.",
            "Rogue out and destroy infected stunted hills to prevent vector transmission.",
            "Maintain clean bunds and avoid stagger planting."
        ]
    }
}

def load_ai_model():
    global model, class_names
    if os.path.exists(CLASS_NAMES_PATH):
        with open(CLASS_NAMES_PATH, 'r', encoding='utf-8') as f:
            class_names = json.load(f)
        print(f"[AI Service] Loaded {len(class_names)} classes: {class_names}")
    else:
        print(f"[AI Service] WARNING: Class names file not found at {CLASS_NAMES_PATH}")

    if os.path.exists(MODEL_PATH):
        import tensorflow as tf
        print(f"[AI Service] Loading trained CNN + LSTM model from {MODEL_PATH}...")
        model = tf.keras.models.load_model(MODEL_PATH)
        print("[AI Service] Model loaded successfully into memory!")
    else:
        print(f"[AI Service] Model file not found at {MODEL_PATH} (will load once training finishes).")

@app.on_event("startup")
def startup_event():
    load_ai_model()

class ScanRequest(BaseModel):
    image: str
    crop: Optional[str] = "Rice"
    fieldId: Optional[str] = "#AG-88291"

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "classes_count": len(class_names),
        "classes": class_names,
        "api_key_configured": bool(SCANNER_API_KEY)
    }

@app.post("/predict")
def predict_crop_disease(payload: ScanRequest):
    global model, class_names
    # If model was not loaded on startup (e.g. training just completed), try loading now
    if model is None:
        load_ai_model()

    if model is None:
        raise HTTPException(status_code=503, detail="AI Crop Scanner model is not yet loaded.")

    try:
        # 1. Decode base64 image
        img_str = payload.image
        if "," in img_str:
            img_str = img_str.split(",")[1]

        img_bytes = base64.b64decode(img_str)
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")

        # 2. Preprocess to 128x128 normalized [0, 1]
        img = img.resize((128, 128))
        img_array = np.array(img, dtype=np.float32) / 255.0
        input_tensor = np.expand_dims(img_array, axis=0) # (1, 128, 128, 3)

        # 3. Model Inference
        predictions = model.predict(input_tensor, verbose=0)[0]
        pred_idx = int(np.argmax(predictions))
        confidence = float(predictions[pred_idx])
        raw_class = class_names[pred_idx] if pred_idx < len(class_names) else "Unknown"

        # 4. Lookup agronomic metadata
        info = DISEASE_KNOWLEDGE.get(raw_class.lower(), {
            "display_name": raw_class.title(),
            "default_severity": "Moderate",
            "description": f"Condition {raw_class} identified via CNN+LSTM leaf feature sequence.",
            "recommendations": ["Consult local Krishi Vigyan Kendra (KVK) for localized management."]
        })

        # Calculate severity
        if raw_class.lower() == "healthy":
            severity = "Healthy"
        elif confidence > 0.85:
            severity = "Severe" if info["default_severity"] == "Severe" else "Moderate"
        else:
            severity = "Early Stage"

        # Build all probabilities dict
        all_probs = {}
        for idx, prob in enumerate(predictions):
            c_name = class_names[idx] if idx < len(class_names) else f"Class_{idx}"
            all_probs[c_name] = round(float(prob), 4)

        return {
            "success": True,
            "issue": info["display_name"],
            "raw_class": raw_class,
            "confidence": round(confidence, 4),
            "confidence_percentage": f"{round(confidence * 100, 1)}%",
            "severity": severity,
            "description": info["description"],
            "recommendations": info["recommendations"],
            "all_probabilities": all_probs,
            "crop": payload.crop or "Rice",
            "fieldId": payload.fieldId,
            "model_architecture": "CNN + LSTM"
        }

    except Exception as e:
        print(f"[AI Service] Error processing scan: {e}")
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)
