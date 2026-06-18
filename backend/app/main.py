from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, projects, tasks, analytics, users

# Create database tables automatically
# Note: For production use with alembic migrations, you might disable this, 
# but for easy setup/development/demoing, this is ideal.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskFlow API",
    description="Backend services for TaskFlow Project Management Application",
    version="1.0.0"
)

# Configure CORS
# In production, specify the allowed origins for increased security
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development/testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(analytics.router)
app.include_router(users.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "name": "TaskFlow API Service",
        "docs_url": "/docs"
    }
