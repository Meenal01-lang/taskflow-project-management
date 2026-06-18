# TaskFlow Deployment Guide

This document provides step-by-step instructions on deploying the TaskFlow application to cloud hosting services.

- **Backend (FastAPI)**: Deployed to [Render](https://render.com) (with a managed PostgreSQL database).
- **Frontend (React)**: Deployed to [Vercel](https://vercel.com).

---

## 💾 1. Backend Deployment on Render

### Step 1: Create a PostgreSQL Database
1. Sign in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New** (top right) and select **PostgreSQL**.
3. Configure your database details:
   - **Name**: `taskflow-db`
   - **Database Name**: `taskflow_db`
   - **User**: `taskflow_admin`
   - **Region**: Select a region close to your target audience.
4. Click **Create Database**.
5. Once active, copy the **External Connection String** (format: `postgres://user:password@host/dbname`).

### Step 2: Create a Web Service
1. On the Render Dashboard, click **New** and select **Web Service**.
2. Connect your Git repository containing the project.
3. Configure the Web Service settings:
   - **Name**: `taskflow-api`
   - **Region**: Same region as your database.
   - **Root Directory**: `backend` (crucial so Render runs inside the backend workspace)
   - **Runtime**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Expand the **Advanced** section to add **Environment Variables**:
   - `DATABASE_URL`: Paste the PostgreSQL external connection string you copied in Step 1.
   - `JWT_SECRET_KEY`: Enter a strong random secret key (e.g. `your_production_secret_key_here`).
5. Click **Create Web Service**. Render will install requirements, create database tables automatically using SQLAlchemy, and launch the API.
6. Once deployed, note down your web service URL (e.g. `https://taskflow-api.onrender.com`).

---

## 🎨 2. Frontend Deployment on Vercel

### Step 1: Push Code to GitHub
Ensure your code is pushed to your Git repository (GitHub/GitLab/Bitbucket) to sync with Vercel.

### Step 2: Configure Vercel Project
1. Log into your [Vercel Dashboard](https://vercel.com).
2. Click **Add New** and select **Project**.
3. Import your Git repository.
4. Configure the project parameters:
   - **Framework Preset**: `Vite` (Vercel automatically detects this)
   - **Root Directory**: `frontend` (crucial so Vercel compiles only the frontend workspace)
5. Expand the **Environment Variables** section and add:
   - `VITE_API_URL`: Paste your Render Web Service URL (e.g. `https://taskflow-api.onrender.com`). *Do not add a trailing slash.*
6. Click **Deploy**. Vercel will install dependencies, compile assets, and launch your hosting platform.

---

## 🛠️ 3. Troubleshooting & Production Adjustments

### CORS (Cross-Origin Resource Sharing)
By default, the backend allows all origins:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    ...
)
```
For production, it is recommended to replace `["*"]` in `backend/app/main.py` with your specific Vercel frontend URL (e.g. `["https://taskflow.vercel.app"]`) to restrict unauthorized domain origins.

### Database Migrations
FastAPI currently recreates schema using `Base.metadata.create_all(bind=engine)`. If you make changes to DB columns in production, we recommend installing `alembic` to run migrations:
```bash
pip install alembic
alembic init migrations
```
This avoids clearing database records during redeployments.
