# 4Sight: Selfie Analysis Web App

4Sight is a full-stack web app that lets you upload a selfie and analyzes it using a multimodal LLM (such as OpenAI GPT-4V). It extracts key parameters about your appearance, background, and image quality, and highlights if the selfie may need review.

---

## Features
- Upload a selfie via a simple web UI
- Analyzes the image for attire, background, facial expression, pose, quality, and more
- Uses a multimodal LLM (e.g., OpenAI GPT-4V) for analysis
- Displays extracted parameters and a status message ("Looks good" or "Review suggested")

---

## Backend Setup (Python FastAPI)

### 1. Install dependencies

```
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Set your LLM API key

Create a `.env` file in the `backend/` folder:

```
OPENAI_API_KEY=sk-...
```

Replace `sk-...` with your actual OpenAI API key (GPT-4V access required).

### 3. Run the backend

```
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

---

## Frontend Setup (React)

### 1. Install dependencies

```
cd frontend
npm install
```

### 2. Start the frontend

```
npm start
```

The app will run at [http://localhost:3000](http://localhost:3000)

---

## Usage
1. Start the backend (see above).
2. Start the frontend (see above).
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
4. Upload a selfie and view the analysis.

---

## Notes
- Your API key is **never** sent to the frontend or browser.
- Images are only sent to the LLM for analysis and not stored.
- You may use other LLM providers (e.g., Gemini Pro Vision) by adapting `main.py` and setting the relevant API key and endpoint.

---

## File Structure

- `backend/`: FastAPI backend
  - `main.py`: API server
  - `requirements.txt`: Python dependencies
- `frontend/`: React frontend
  - `src/App.js`: Main React component
  - `src/App.css`: Styling
  - `package.json`: Frontend dependencies

---

## Customization
- To use a different LLM provider, update the backend API call logic and set the appropriate environment variable for the API key.
- The review logic is implemented in the frontend (`App.js`).

---

## License
MIT
