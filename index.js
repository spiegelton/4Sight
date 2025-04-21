const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
require('dotenv').config();
const fs = require('fs');
console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.slice(0,4) + '...' + process.env.OPENAI_API_KEY.slice(-4) : 'NOT SET');
const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MODEL_NAME = "gemini-2.5-pro-preview-03-25";

const LLM_PROMPT = `You are an image analysis assistant. Given a selfie, extract the following parameters and return your answer as a JSON object with the following keys and allowed values:\n  - Attire: (formal / casual / uniform / mismatched / unclear)\n  - Background: (home / office / shop / outdoor / studio / inconsistent / unclear)\n  - Facial Expression: (neutral / smiling / anxious / distracted / unclear)\n  - Head Pose: (frontal / side / tilted / downward / upward / off-center / unnatural / unclear)\n  - Presence of Additional Faces: (yes / no / unclear)\n  - Accessories: (none / eyewear / headphones / cap / luxury item / unusual / obscured / unclear)\n  - Grooming: (well-groomed / unkempt / average / unclear)\n  - Image Quality: (high / medium / low / blurry / dark / overexposed / unclear)\n  - Lighting Condition: (natural / artificial / low light / backlit / unclear)\n  - Liveness Indicator: (natural posture / forced / static / unclear)\n  - Facial Alignment: (aligned / off-center / distorted / unclear)\n  - Additional Checks: (Airforce Uniform / Animals / Army Uniform / Auto Rickshaw / Bean bag / Bed / Bicycle / Bike / Black Coat / Blackboard / Bullock Cart / Bungalow / Bus / Cab / Car / Car Interiors / Chair / Chef Uniform / Chef's Hat / Chemist / CISF Uniform / Cloth Rack / Coin Pouch / Construction Work / Cubicles / Desk / Food Cart / Food Stall / Footpath / Formal Clothes / Fridge / Garage / Garden / Gas Stove / General Store / Green Screen / Grocery Store / Gym Helmet / Hut / Kitchen / Laptop / Macbook / Meeting Room / Mobiles / Monitors / Navy Uniform / Open Field / Plastic Chair / Police Uniform / Rapid Metro / Shop / Store / Suit / Supermarket / Swiggy Tshirt / Tea Kettle / Tool box / Topless / Tractor / Traffic Signal / Trial Room / Umbrella / Underbshirt / Ultracompany Tshirt / Vanity Mirror / Vegetables / Warehouse / Watchman Uniform / Weighing Scale / Whiteboard / Zomato Tshirt / none / unclear)\nOnly use the provided options for each parameter.`;

// In-memory settings (could be replaced with persistent storage)
let settings = {};
const settingsPath = path.join(__dirname, 'settings.json');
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
    const prompt = `You are an image analysis assistant. Given a selfie, extract the following parameters and return your answer as a JSON object with the following keys and allowed values:\n  - Attire: (formal / casual / uniform / mismatched / unclear)\n  - Background: (home / office / shop / outdoor / studio / inconsistent / unclear)\n  - Facial Expression: (neutral / smiling / anxious / distracted / unclear)\n  - Head Pose: (frontal / side / tilted / downward / upward / off-center / unnatural / unclear)\n  - Presence of Additional Faces: (yes / no / unclear)\n  - Accessories: (none / eyewear / headphones / cap / luxury item / unusual / obscured / unclear)\n  - Grooming: (well-groomed / unkempt / average / unclear)\n  - Image Quality: (high / medium / low / blurry / dark / overexposed / unclear)\n  - Lighting Condition: (natural / artificial / low light / backlit / unclear)\n  - Liveness Indicator: (natural posture / forced / static / unclear)\n  - Facial Alignment: (aligned / off-center / distorted / unclear)\n  - Additional Checks: (Airforce Uniform / Animals / Army Uniform / Auto Rickshaw / Bean bag / Bed / Bicycle / Bike / Black Coat / Blackboard / Bullock Cart / Bungalow / Bus / Cab / Car / Car Interiors / Chair / Chef Uniform / Chef's Hat / Chemist / CISF Uniform / Cloth Rack / Coin Pouch / Construction Work / Cubicles / Desk / Food Cart / Food Stall / Footpath / Formal Clothes / Fridge / Garage / Garden / Gas Stove / General Store / Green Screen / Grocery Store / Gym Helmet / Hut / Kitchen / Laptop / Macbook / Meeting Room / Mobiles / Monitors / Navy Uniform / Open Field / Plastic Chair / Police Uniform / Rapid Metro / Shop / Store / Suit / Supermarket / Swiggy Tshirt / Tea Kettle / Tool box / Topless / Tractor / Traffic Signal / Trial Room / Umbrella / Underbshirt / Ultracompany Tshirt / Vanity Mirror / Vegetables / Warehouse / Watchman Uniform / Weighing Scale / Whiteboard / Zomato Tshirt / none / unclear)\nOnly use the provided options for each parameter.`;

    // OpenAI expects images as data URLs
    const imageDataUrl = `data:image/jpeg;base64,${imageBase64}`;
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1",
      messages: [
        {
          role: "system",
          content: prompt
        },
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: imageDataUrl } }
          ]
        }
      ],
      max_tokens: 1024
    });
    const text = completion.choices?.[0]?.message?.content || '';
    let result = {};
    try { result = JSON.parse(text); } catch { result = { raw: text, openaiRaw: completion }; }
    res.json(result);
  } catch (err) {
    console.error('OpenAI Vision error:', err?.response?.data || err.message);
    res.status(500).json({ error: err?.response?.data || err.message });
  }
});

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'build')));

// Listen on the port provided by environment (for Firebase/Cloud Run)
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// SPA fallback: serve index.html for any unknown route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});
