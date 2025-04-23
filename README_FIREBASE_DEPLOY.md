# Firebase Full-Stack Deployment Guide for 4Sight

## 1. Prerequisites
- Install [Firebase CLI](https://firebase.google.com/docs/cli)
- Install [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) (for Cloud Run)
- Ensure you have a Firebase project created

## 2. Frontend (React) Deployment
```
cd frontend
npm install
npm run build
cd ..
firebase deploy --only hosting
```

## 3. Backend (FastAPI) Deployment via Cloud Run
- Make sure your backend exposes all endpoints under `/api/` (already set)
- Containerize your backend:

```
cd backend
# Create Dockerfile if not present
# Build and push image (replace <PROJECT_ID> and <REGION> as needed)
gcloud builds submit --tag gcr.io/<PROJECT_ID>/4sight-backend

gcloud run deploy 4sight-backend \
  --image gcr.io/<PROJECT_ID>/4sight-backend \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated
```

- Note: Update `firebase.json` if you use a different service name or region.

## 4. API Proxy
Firebase Hosting will proxy all `/api/**` requests to your Cloud Run backend.

## 5. Environment Variables
- Set any required environment variables (e.g., `GOOGLE_API_KEY`) in your Cloud Run service settings.

---

**You are now set up for full-stack deployment with Firebase Hosting (frontend) and Cloud Run (backend)!**
