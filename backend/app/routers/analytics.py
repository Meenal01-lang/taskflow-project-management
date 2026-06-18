from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date
from typing import List
from collections import defaultdict
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api", tags=["Analytics"])

@router.get("/analytics", response_model=schemas.AnalyticsOut)
def get_analytics(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Fetch user's projects and tasks
    projects = db.query(models.Project).filter(models.Project.user_id == current_user.id).all()
    project_ids = [p.id for p in projects]

    tasks = []
    if project_ids:
        tasks = db.query(models.Task).filter(models.Task.project_id.in_(project_ids)).all()

    # 2. Compute Dashboard Summary
    total_projects = len(projects)
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.status == "Done")
    pending_tasks = sum(1 for t in tasks if t.status in ["Todo", "In Progress"])
    
    today = date.today()
    overdue_tasks = sum(1 for t in tasks if t.status != "Done" and t.due_date < today)

    summary = schemas.DashboardSummary(
        total_projects=total_projects,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        overdue_tasks=overdue_tasks
    )

    # 3. Tasks Completed Per Month
    # We group by the task's created_at month or due_date month. Let's group by created_at month for completed tasks.
    completed_tasks_list = [t for t in tasks if t.status == "Done" and t.created_at]
    monthly_counts = defaultdict(int)
    for t in completed_tasks_list:
        # Format as "YYYY-MM" or "Month"
        month_name = t.created_at.strftime("%B")
        monthly_counts[month_name] += 1
    
    # Sort months or just output as items
    # In case there are no tasks, return the last 6 months with 0
    # To keep it simple and clean:
    months_order = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    current_month_index = datetime.now().month
    # Get last 6 months
    last_6_months = []
    for i in range(5, -1, -1):
        m_idx = (current_month_index - 1 - i) % 12
        m_name = months_order[m_idx]
        last_6_months.append(schemas.MonthlyTaskCompletion(
            month=m_name,
            completed=monthly_counts[m_name]
        ))

    # 4. Task Distribution by Status
    status_counts = {"Todo": 0, "In Progress": 0, "Done": 0}
    for t in tasks:
        if t.status in status_counts:
            status_counts[t.status] += 1
    
    status_distribution = [
        schemas.StatusDistribution(status=k, count=v)
        for k, v in status_counts.items()
    ]

    # 5. Task Distribution by Priority
    priority_counts = {"Low": 0, "Medium": 0, "High": 0}
    for t in tasks:
        if t.priority in priority_counts:
            priority_counts[t.priority] += 1
    
    priority_distribution = [
        schemas.PriorityDistribution(priority=k, count=v)
        for k, v in priority_counts.items()
    ]

    # 6. Project Completion Progress
    project_progress = []
    for p in projects:
        project_tasks = [t for t in tasks if t.project_id == p.id]
        total_p_tasks = len(project_tasks)
        if total_p_tasks == 0:
            prog = 100 if p.status == "Completed" else 0
        else:
            done_p_tasks = sum(1 for t in project_tasks if t.status == "Done")
            prog = int((done_p_tasks / total_p_tasks) * 100)
        
        project_progress.append(schemas.ProjectProgress(
            project_id=p.id,
            project_name=p.name,
            status=p.status,
            progress_percentage=prog
        ))

    return schemas.AnalyticsOut(
        summary=summary,
        monthly_tasks=last_6_months,
        status_distribution=status_distribution,
        priority_distribution=priority_distribution,
        project_progress=project_progress
    )


@router.get("/activities", response_model=List[schemas.ActivityLogOut])
def get_activities(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.ActivityLog).filter(
        models.ActivityLog.user_id == current_user.id
    ).order_by(models.ActivityLog.created_at.desc()).limit(15).all()
