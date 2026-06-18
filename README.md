# TaskFlow - Full-Stack Project Management Tool

TaskFlow is a production-ready, full-stack Project Management application tailored for students, freshers, and small teams. It simplifies task management and project organization with a modern SaaS-style dashboard, interactive performance analytics, and a column-based Kanban board.

## 🚀 Tech Stack

- **Frontend**: React (v19), TypeScript, Tailwind CSS (v4), React Router (v7), Axios, Recharts
- **Backend**: FastAPI, Python (3.12+), SQLAlchemy ORM, JWT Authentication
- **Database**: SQLite (default for development), PostgreSQL (production-ready)
- **Deployment**: Vercel (Frontend), Render (Backend)

---

## 📂 Project Architecture

```
taskflow/
├── backend/                  # FastAPI Backend Workspace
│   ├── app/
│   │   ├── routers/          # API Route Controllers
│   │   │   ├── auth.py       # JWT Login & Registration
│   │   │   ├── projects.py   # Project CRUD Operations
│   │   │   ├── tasks.py      # Task CRUD & Status updates
│   │   │   ├── analytics.py  # Performance metrics compiles
│   │   │   └── users.py      # Profile updates & Password change
│   │   ├── auth.py           # JWT generation & verification middleware
│   │   ├── config.py         # App settings & dotenv bindings
│   │   ├── database.py       # SQLAlchemy Session configurations
│   │   ├── main.py           # FastAPI entry point
│   │   ├── models.py         # SQLAlchemy DB models mapping
│   │   └── schemas.py        # Pydantic data validation schemas
│   ├── .env                  # Configuration variables
│   ├── requirements.txt      # Backend Python dependencies
│   └── schema.sql            # PostgreSQL schema definition
├── frontend/                 # React Frontend Workspace
│   ├── src/
│   │   ├── components/       # Reusable layout UI components
│   │   ├── context/          # State providers (AuthContext)
│   │   ├── pages/            # View pages (Dashboard, Kanban, etc.)
│   │   ├── services/         # Axios API client interceptor
│   │   ├── App.tsx           # Router configuration & protected layout
│   │   ├── index.css         # Tailwind directives & Inter fonts
│   │   └── main.tsx          # React application entry point
│   ├── package.json          # Frontend packages & scripts
│   └── vite.config.ts        # Vite configuration with Tailwind
└── README.md                 # Project workspace documentation
```

---

## ⚙️ Setup and Execution

### Prerequisites
- Node.js (v18+)
- Python (3.10+)

### 1. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Verify your `.env` configuration exists. The backend automatically creates a local SQLite database (`taskflow.db`) if not already present.
5. Start the FastAPI development server:
   ```bash
   fastapi dev app/main.py
   # Or using uvicorn:
   uvicorn app.main:app --reload --port 8000
   ```
6. The backend will be online at `http://localhost:8000`. You can inspect raw endpoints using the interactive Swagger UI at `http://localhost:8000/docs`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser at `http://localhost:5173`.

---

## 📡 API Overview

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login to obtain a JWT token
- `GET /api/auth/me` - Fetch the current user details

### Projects
- `GET /api/projects` - List all projects owned by the user
- `POST /api/projects` - Create a new project workspace
- `GET /api/projects/{id}` - Fetch project details and task listings
- `PUT /api/projects/{id}` - Update project properties
- `DELETE /api/projects/{id}` - Delete project workspace (cascades tasks)

### Tasks
- `POST /api/projects/{id}/tasks` - Add a task under a project
- `PUT /api/tasks/{id}` - Modify task details
- `PUT /api/tasks/{id}/status` - Move a task between Kanban columns
- `DELETE /api/tasks/{id}` - Delete a task
- `GET /api/tasks/export` - Export all user tasks to CSV format

### Analytics & Activity
- `GET /api/analytics` - Compile dashboard summary metrics and charts
- `GET /api/activities` - Retrieve the recent activity feed logs

### Profile
- `PUT /api/users/profile` - Update username or email
- `PUT /api/users/password` - Update user password

---

## 🛡️ Key Features Walkthrough

1. **JWT Session Interceptor**: Requests to the backend are automatically intercepted by Axios (`src/services/api.ts`), attaching the JWT token stored in local storage.
2. **Native HTML5 Drag and Drop**: Tasks can be dragged across Todo, In Progress, and Done columns on the Kanban board. Drops immediately update the database using `/api/tasks/{id}/status` for smooth performance.
3. **Workspace Alerts**: The top navbar checks for deadlines and overdue tasks, compiling active notifications with warning states.
4. **CSV Exporter**: Generates a download of task attributes directly inside your project board or logs a spreadsheet of all workspace items.
