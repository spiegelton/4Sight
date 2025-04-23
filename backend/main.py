import os
import io
import json
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import google.generativeai as genai # Gemini SDK

# Load environment variables from .env if present
load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
MODEL_NAME = "gemini-2.5-pro-preview-03-25"

# LLM prompt as specified
LLM_PROMPT = (
    "You are an image analysis assistant. Given a selfie, extract the following parameters and return your answer as a JSON object with the following keys and allowed values:\n"
    "  - Attire: (formal / casual / uniform / mismatched / unclear)\n"
    "  - Background: (home / office / shop / outdoor / studio / inconsistent / unclear)\n"
    "  - Facial Expression: (neutral / smiling / anxious / distracted / unclear)\n"
    "  - Head Pose: (frontal / side / tilted / downward / upward / off-center / unnatural / unclear)\n"
    "  - Presence of Additional Faces: (yes / no / unclear)\n"
    "  - Accessories: (none / eyewear / headphones / cap / luxury item / unusual / obscured / unclear)\n"
    "  - Grooming: (well-groomed / unkempt / average / unclear)\n"
    "  - Image Quality: (high / medium / low / blurry / dark / overexposed / unclear)\n"
    "  - Lighting Condition: (natural / artificial / low light / backlit / unclear)\n"
    "  - Liveness Indicator: (natural posture / forced / static / unclear)\n"
    "  - Facial Alignment: (aligned / off-center / distorted / unclear)\n"
    "  - Additional Checks: (Airforce Uniform / Animals / Army Uniform / Auto Rickshaw / Bean bag / Bed / Bicycle / Bike / Black Coat / Blackboard / Bullock Cart / Bungalow / Bus / Cab / Car / Car Interiors / Chair / Chef Uniform / Chef's Hat / Chemist / CISF Uniform / Cloth Rack / Coin Pouch / Construction Work / Cubicles / Desk / Food Cart / Food Stall / Footpath / Formal Clothes / Fridge / Garage / Garden / Gas Stove / General Store / Green Screen / Grocery Store / Gym Helmet / Hut / Kitchen / Laptop / Macbook / Meeting Room / Mobiles / Monitors / Navy Uniform / Open Field / Plastic Chair / Police Uniform / Rapid Metro / Shop / Store / Suit / Supermarket / Swiggy Tshirt / Tea Kettle / Tool box / Topless / Tractor / Traffic Signal / Trial Room / Umbrella / Underbshirt / Ultracompany Tshirt / Vanity Mirror / Vegetables / Warehouse / Watchman Uniform / Weighing Scale / Whiteboard / Zomato Tshirt / none / unclear)\n"
    "Only use the provided options for each parameter."
)

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/analyze")
async def analyze_selfie(file: UploadFile = File(...)):
    """
    Receives an image file, sends it to Gemini (Google's multimodal LLM), and returns the extracted parameters as JSON.
    """
    if not GOOGLE_API_KEY:
        raise HTTPException(status_code=500, detail="GOOGLE_API_KEY not set in environment.")

    # Read image bytes
    image_bytes = await file.read()

    # Configure Gemini API
    genai.configure(api_key=GOOGLE_API_KEY)
    model = genai.GenerativeModel(MODEL_NAME)

    # Prepare the prompt and image for Gemini
    try:
        response = model.generate_content([
            LLM_PROMPT,
            {"mime_type": file.content_type or "image/jpeg", "data": image_bytes}
        ])
        content = response.text
        # Try to parse the JSON from the model's response
        try:
            params = json.loads(content)
        except Exception:
            # Try to extract JSON substring if model wrapped it in text
            import re
            match = re.search(r'{.*}', content, re.DOTALL)
            if match:
                params = json.loads(match.group(0))
            else:
                raise ValueError("Could not parse JSON from model response.")
        return JSONResponse(content=params)
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

import threading

SETTINGS_FILE = os.path.join(os.path.dirname(__file__), "settings.json")
settings_lock = threading.Lock()

def load_settings():
    with settings_lock:
        if not os.path.exists(SETTINGS_FILE):
            return {"params": [], "reviewValues": {}, "allowedValues": {}}
        with open(SETTINGS_FILE, "r") as f:
            return json.load(f)

def save_settings(settings):
    with settings_lock:
        with open(SETTINGS_FILE, "w") as f:
            json.dump(settings, f, indent=2)

@app.get("/api/settings")
def get_settings():
    """Return all user settings (params, reviewValues, allowedValues)"""
    return load_settings()

@app.post("/api/settings")
def update_settings(new_settings: dict):
    """Update and persist all user settings"""
    save_settings(new_settings)
    return {"status": "success"}

# Health check endpoint
@app.get("/api/")
def root():
    return {"message": "4Sight backend running."}
