const functions = require('firebase-functions');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { OpenAI } = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const LLM_PROMPT = `You are an image analysis assistant. Given a selfie, extract the following parameters and return your answer as a JSON object with the following keys and allowed values:\n  - Attire: (formal / casual / uniform / mismatched / unclear)\n  - Background: (home / office / shop / outdoor / studio / inconsistent / unclear)\n  - Facial Expression: (neutral / smiling / anxious / distracted / unclear)\n  - Head Pose: (frontal / side / tilted / downward / upward / off-center / unnatural / unclear)\n  - Presence of Additional Faces: (yes / no / unclear)\n  - Accessories: (none / eyewear / headphones / cap / luxury item / unusual / obscured / unclear)\n  - Grooming: (well-groomed / unkempt / average / unclear)\n  - Image Quality: (high / medium / low / blurry / dark / overexposed / unclear)\n  - Lighting Condition: (natural / artificial / low light / backlit / unclear)\n  - Liveness Indicator: (natural posture / forced / static / unclear)\n  - Facial Alignment: (aligned / off-center / distorted / unclear)\n  - Additional Checks: (Airforce Uniform / Animals / Army Uniform / Auto Rickshaw / Bean bag / Bed / Bicycle / Bike / Black Coat / Blackboard / Bullock Cart / Bungalow / Bus / Cab / Car / Car Interiors / Chair / Chef Uniform / Chef's Hat / Chemist / CISF Uniform / Cloth Rack / Coin Pouch / Construction Work / Cubicles / Desk / Food Cart / Food Stall / Footpath / Formal Clothes / Fridge / Garage / Garden / Gas Stove / General Store / Green Screen / Grocery Store / Gym Helmet / Hut / Kitchen / Laptop / Macbook / Meeting Room / Mobiles / Monitors / Navy Uniform / Open Field / Plastic Chair / Police Uniform / Rapid Metro / Shop / Store / Suit / Supermarket / Swiggy Tshirt / Tea Kettle / Tool box / Topless / Tractor / Traffic Signal / Trial Room / Umbrella / Underbshirt / Ultracompany Tshirt / Vanity Mirror / Vegetables / Warehouse / Watchman Uniform / Weighing Scale / Whiteboard / Zomato Tshirt / none / unclear)\nOnly use the provided options for each parameter.`;

// In-memory settings (persisted to settings.json)
const settingsPath = path.join(__dirname, 'settings.json');
let settings = {};
if (fs.existsSync(settingsPath)) {
  settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
}

app.get('/api/settings', (req, res) => {
  res.json(settings);
});

app.post('/api/settings', (req, res) => {
  settings = req.body;
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  res.json({ success: true });
});

app.post('/api/analyze', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OPENAI_API_KEY not set in environment.' });
    }
    const imageBase64 = req.body.image;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Image data missing.' });
    }
    // OpenAI Vision API call (gpt-4-vision-preview)
    const response = await openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'system',
          content: LLM_PROMPT
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${imageBase64}` }
            }
          ]
        }
      ],
      max_tokens: 512
    });
    const text = response.choices?.[0]?.message?.content || '';
    let result = {};
    try { result = JSON.parse(text); } catch { result = { raw: text }; }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

exports.api = functions.https.onRequest(app);
