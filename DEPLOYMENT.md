# 🚀 Deployment Guide

This application consists of two parts that need to be deployed:
1.  **Frontend**: React (Vite)
2.  **Backend**: Python (Flask)

You will also need your **Supabase URL & Key**.

---

## 1. Backend Deployment (Render.com)
*Render offers a free tier for hosting Python services.*

1.  Push your code to **GitHub**.
2.  Log in to [Render](https://render.com/).
3.  Click **New +** -> **Web Service**.
4.  Connect your GitHub repository.
5.  **Settings**:
    *   **Root Directory**: `backend` (Important! Your python app is in this subfolder).
    *   **Runtime**: `Python 3`.
    *   **Build Command**: `pip install -r requirements.txt`.
    *   **Start Command**: `gunicorn app:app`.
6.  **Environment Variables**:
    Scroll down to "Environment Variables" and add:
    *   `SUPABASE_URL`: (Your Supabase URL)
    *   `SUPABASE_KEY`: (Your Supabase Anon Key)
7.  Click **Create Web Service**.
8.  **Wait** for deployment to finish. Render will give you a URL (e.g., `https://my-ml-backend.onrender.com`). **Copy this URL**.

---

## 2. Frontend Deployment (Vercel)
*Vercel is excellent for React/Vite apps.*

1.  Log in to [Vercel](https://vercel.com/).
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository.
4.  **Settings**:
    *   **Framework Preset**: Vite (should be auto-detected).
    *   **Root Directory**: Leave as `./` (current) or edit if you moved files. (For this project, the `package.json` is in the root, so leave it empty/root).
5.  **Environment Variables**:
    *   `VITE_SUPABASE_URL`: (Your Supabase URL)
    *   `VITE_SUPABASE_ANON_KEY`: (Your Supabase Anon Key)
    *   `VITE_API_URL`: **PASTE THE RENDER BACKEND URL HERE** (e.g., `https://my-ml-backend.onrender.com`).
        *   *Note: Do not add a trailing slash `/`.*
6.  Click **Deploy**.

---

## 3. Verify
1.  Open your **Vercel URL**.
2.  Upload a dataset.
3.  The frontend should upload to your **Render Backend** successfully.
4.  If you get an error, check the console (F12) to ensure it is calling the Render URL, not `localhost`.

**Done! Your ML Pipeline Builder is live.**
