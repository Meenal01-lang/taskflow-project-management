# 🚀 TaskFlow – Project Management Tool

A modern full-stack project management platform that helps individuals and teams organize projects, manage tasks, track progress, and improve productivity through an intuitive Kanban workflow and analytics dashboard.

---

## 📌 Overview

TaskFlow is a full-stack project management application inspired by tools like Trello and Jira.

It enables users to create projects, organize tasks, monitor deadlines, track completion progress, and visualize productivity metrics through interactive dashboards.

The platform is designed with a clean user experience, secure authentication, and scalable architecture suitable for real-world task management.

---

## ✨ Features

### 🔐 Authentication & Security

* User Registration & Login
* JWT-based Authentication
* Protected Routes
* Secure Password Hashing
* Session Persistence

---

### 📁 Project Management

Users can:

* Create Projects
* Update Project Details
* Delete Projects
* Track Project Status
* Monitor Project Progress

Project Status:

* Planning
* Active
* Completed

---

### ✅ Task Management

Users can:

* Create Tasks
* Edit Tasks
* Delete Tasks
* Assign Priorities
* Set Due Dates
* Track Completion Status

Task Status:

* Todo
* In Progress
* Done

Task Priorities:

* Low
* Medium
* High

---

### 📋 Kanban Board

Interactive task workflow with:

* Todo Column
* In Progress Column
* Done Column

Tasks can be moved between stages for seamless workflow management.

---

### 🔍 Search & Filters

* Search Tasks
* Filter by Project
* Filter by Status
* Filter by Priority
* Sort by Due Date

---

### 📊 Analytics Dashboard

Visualize productivity using:

* Task Status Distribution
* Priority Distribution
* Monthly Task Completion Trends
* Project Progress Metrics
* Productivity Insights

Powered by Recharts.

---

### 🔔 Notifications

* Upcoming Deadlines
* Overdue Tasks
* Project Completion Alerts

---

### 👤 Profile Management

* Update User Profile
* Change Password
* Manage Account Settings

---

### 🌙 Modern User Experience

* Responsive Design
* Mobile Friendly
* Dark Mode Support
* Dashboard Widgets
* Loading States
* Success Notifications

---

## 🛠️ Tech Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* React Router
* Axios
* Recharts

### Backend

* FastAPI
* Python
* SQLAlchemy
* JWT Authentication

### Database

* PostgreSQL

### Deployment

* Vercel (Frontend)
* Render (Backend)

---

## 🏗️ System Architecture

```text
Frontend (React + TypeScript)
            │
            ▼
      FastAPI Backend
            │
 ┌──────────┴──────────┐
 ▼                     ▼
PostgreSQL        JWT Auth
(Database)       Security Layer
```

---

## 📊 Core Modules

### Dashboard

* Project Overview
* Task Statistics
* Progress Tracking
* Productivity Insights

### Projects

* Project CRUD Operations
* Status Management
* Progress Monitoring

### Tasks

* Task CRUD Operations
* Kanban Workflow
* Priority Management
* Deadline Tracking

### Analytics

* Completion Trends
* Priority Analysis
* Status Distribution

### Profile

* User Settings
* Password Updates
* Account Management

---

## 🗄️ Database Design

### Users

* id
* username
* email
* password_hash
* created_at

### Projects

* id
* user_id
* name
* description
* status
* start_date
* end_date

### Tasks

* id
* project_id
* title
* description
* priority
* status
* due_date
* created_at

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/your-username/taskflow-project-management.git
cd taskflow-project-management
```

---

### Backend Setup

```bash
cd backend

python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend runs on:

```text
http://localhost:8000
```

---

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## 🔑 Environment Variables

Create a `.env` file inside the backend folder:

```env
DATABASE_URL=your_database_url
SECRET_KEY=your_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

---

## 📸 Screenshots

### Dashboard

### Projects Page

### Kanban Board

### Analytics Dashboard

---

## 🎯 Key Highlights

* Full-Stack Development
* RESTful API Architecture
* JWT Authentication
* PostgreSQL Database Design
* Kanban Workflow Implementation
* Interactive Data Visualization
* Responsive UI/UX
* Production-Ready Architecture

---

## 🚀 Future Enhancements

* Team Collaboration
* Task Assignment
* Real-Time Notifications
* File Attachments
* Activity Logs
* Email Reminders
* AI-Powered Productivity Insights

---

## 👩‍💻 Author

**Meenal**

B.Tech CSE (AI) | Full-Stack Developer | AI/ML Enthusiast

GitHub: https://github.com/Meenal01-lang

---

⭐ If you found this project useful, consider giving it a star.

