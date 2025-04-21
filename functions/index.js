const functions = require('firebase-functions');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL_NAME = "gemini-2.5-pro-preview-03-25";

const LLM_PROMPT = `You are an image analysis assistant. Given a selfie, extract the following parameters and return your answer as a JSON object with the following keys and allowed values:\n  - Attire: (formal / casual / uniform / mismatched / unclear)\n  - Background: (home / office / shop / outdoor / studio / inconsistent / unclear)\n  - Facial Expression: (neutral / smiling / anxious / distracted / unclear)\n  - Head Pose: (frontal / side / tilted / downward / upward / off-center / unnatural / unclear)\n  - Presence of Additional Faces: (yes / no / unclear)\n  - Accessories: (none / eyewear / headphones / cap / luxury item / unusual / obscured / unclear)\n  - Grooming: (well-groomed / unkempt / average / unclear)\n  - Image Quality: (high / medium / low / blurry / dark / overexposed / unclear)\n  - Lighting Condition: (natural / artificial / low light / backlit / unclear)\n  - Liveness Indicator: (natural posture / forced / static / unclear)\n  - Facial Alignment: (aligned / off-center / distorted / unclear)\n  - Additional Checks: (Airforce Uniform / Animals / Army Uniform / Auto Rickshaw / Bean bag / Bed / Bicycle / Bike / Black Coat / Blackboard / Bullock Cart / Bungalow / Bus / Cab / Car / Car Interiors / Chair / Chef Uniform / Chef's Hat / Chemist / CISF Uniform / Cloth Rack / Coin Pouch / Construction Work / Cubicles / Desk / Food Cart / Food Stall / Footpath / Formal Clothes / Fridge / Garage / Garden / Gas Stove / General Store / Green Screen / Grocery Store / Gym Helmet / Hut / Kitchen / Laptop / Macbook / Meeting Room / Mobiles / Monitors / Navy Uniform / Open Field / Plastic Chair / Police Uniform / Rapid Metro / Shop / Store / Suit / Supermarket / Swiggy Tshirt / Tea Kettle / Tool box / Topless / Tractor / Traffic Signal / Trial Room / Umbrella / Underbshirt / Ultracompany Tshirt / Vanity Mirror / Vegetables / Warehouse / Watchman Uniform / Weighing Scale / Whiteboard / Zomato Tshirt / none / unclear)\nOnly use the provided options for each parameter.`;

// In-memory settings (could be replaced with Firestore for persistence)
let settings = require('./settings.json');

app.get('/', (req, res) => {
  res.json({ status: '4Sight Firebase Functions backend running.' });
});

app.get('/settings', (req, res) => {
  res.json(settings);
});

app.post('/settings', (req, res) => {
  settings = req.body;
  // Optionally persist to Firestore or file
  res.json({ success: true });
});

app.post('/analyze', async (req, res) => {
  try {
    if (!GOOGLE_API_KEY) {
      return res.status(500).json({ error: 'GOOGLE_API_KEY not set in environment.' });
    }
    // Expect base64 image in req.body.image
    const imageBase64 = req.body.image;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Image data missing.' });
    }
    // Call Gemini API (update endpoint as needed)
    const geminiResp = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL_NAME + ':generateContent?key=' + GOOGLE_API_KEY,
      {
        contents: [{
          parts: [
            { text: LLM_PROMPT },
            { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }
          ]
        }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 512 }
      }
    );
    const text = geminiResp.data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    let result = {};
    try { result = JSON.parse(text); } catch { result = { raw: text }; }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

exports.api = functions.https.onRequest(app);
