# Deployment Guide

This guide details the steps to deploy the application's backend to Render and frontend to Vercel.

## 1. Backend Deployment (Render)

The backend is built with Node.js/Express.

### Steps:
1.  **Push to GitHub**: Ensure your latest code is pushed to your GitHub repository.
2.  **Create Web Service**:
    *   Go to [Render Dashboard](https://dashboard.render.com/).
    *   Click **New +** -> **Web Service**.
    *   Connect your GitHub repository (`project-del` or similar).
3.  **Configuration**:
    *   **Runtime**: Node
    *   **Build Command**: `npm install` (or specific backend install command if separate)
    *   **Start Command**: `node server/server.js` (Verify this matches your folder structure, as server is in `server/`)
    *   **Root Directory**: `server` (Important! Set this so Render runs commands inside the server folder).
4.  **Environment Variables**:
    Current required variables based on codebase:
    *   `PORT`: `5000` (or let Render assign one)
    *   `FRONTEND_URL`: The URL of your Vercel frontend (e.g., `https://your-app.vercel.app`). You can set this *after* deploying the frontend.
    *   `MONGO_URI`: Your MongoDB connection string.
    *   `JWT_SECRET`: Secret key for authentication.

## 2. Frontend Deployment (Vercel)

The frontend is built with React + Vite.

### Steps:
1.  **Import Project**:
    *   Go to [Vercel Dashboard](https://vercel.com/dashboard).
    *   Click **Add New...** -> **Project**.
    *   Import your GitHub repository.
2.  **Configuration**:
    *   **Framework Preset**: Vite
    *   **Root Directory**: `client` (Important! Click "Edit" next to Root Directory and select the `client` folder).
3.  **Environment Variables**:
    *   **This is CRITICAL for production connectivity.**
    *   Add the following variable:
        *   **Name**: `VITE_API_URL`
        *   **Value**: Your Render Backend URL + `/api`.
        *   *Example*: `https://your-backend-service.onrender.com/api` (Ensure there is NO trailing slash at the very end if possible, though the code handles it, cleaner is better).
4.  **Deploy**: Click **Deploy**.

## 3. Post-Deployment Checks

1.  **CORS**: Once the Frontend is deployed and you have the URL (e.g., `https://myapp.vercel.app`), go back to your **Render Dashboard** -> **Environment** and update/add `FRONTEND_URL` to match this domain. This ensures the backend allows requests from your frontend.
2.  **Verify Connection**: Open the Vercel app. Open the Network tab in Developer Tools. Login and ensure requests go to `https://your-backend.onrender.com/api/...` and NOT `localhost:5000`.

## 4. Local Development

To run locally:

**Backend**:
```bash
cd server
npm install
npm start
```
Runs on `http://localhost:5000`.

**Frontend**:
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173`.

The local frontend will default to `http://localhost:5000` if `VITE_API_URL` is not set in a local `.env` file, ensuring seamless local development.
