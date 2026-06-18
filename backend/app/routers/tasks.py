import csv
from io import StringIO
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api", tags=["Tasks"])

@router.get("/tasks/export")
def export_tasks(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch all tasks of projects owned by the user
    tasks = db.query(models.Task).join(models.Project).filter(
        models.Project.user_id == current_user.id
    ).all()

    # Generate CSV in memory
    f = StringIO()
    writer = csv.writer(f)
    
    # Write header
    writer.writerow(["Task ID", "Project Name", "Title", "Description", "Priority", "Status", "Due Date", "Created At"])
    
    for task in tasks:
        writer.writerow([
            task.id,
            task.project.name,
            task.title,
            task.description or "",
            task.priority,
            task.status,
            task.due_date.strftime("%Y-%m-%d") if task.due_date else "",
            task.created_at.strftime("%Y-%m-%d %H:%M:%S") if task.created_at else ""
        ])

    # Reset buffer position
    f.seek(0)
    
    response = StreamingResponse(iter([f.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=taskflow_tasks_export.csv"
    return response


@router.post("/projects/{project_id}/tasks", response_model=schemas.TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    task_data: schemas.TaskCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify project belongs to user
    project = db.query(models.Project).filter(
        models.Project.id == project_id,
        models.Project.user_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or not owned by user"
        )

    db_task = models.Task(
        project_id=project_id,
        title=task_data.title,
        description=task_data.description,
        priority=task_data.priority,
        status=task_data.status,
        due_date=task_data.due_date
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        project_id=project_id,
        description=f"Created task '{db_task.title}' in project '{project.name}'"
    )
    db.add(activity)
    db.commit()

    return db_task


@router.get("/projects/{project_id}/tasks", response_model=List[schemas.TaskOut])
def get_project_tasks(
    project_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify project belongs to user
    project = db.query(models.Project).filter(
        models.Project.id == project_id,
        models.Project.user_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project.tasks


@router.put("/tasks/{task_id}", response_model=schemas.TaskOut)
def update_task(
    task_id: int,
    task_data: schemas.TaskUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Join Task and Project to verify ownership
    task = db.query(models.Task).join(models.Project).filter(
        models.Task.id == task_id,
        models.Project.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    update_data = task_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        project_id=task.project_id,
        description=f"Updated task '{task.title}'"
    )
    db.add(activity)
    db.commit()

    return task


@router.put("/tasks/{task_id}/status", response_model=schemas.TaskOut)
def update_task_status(
    task_id: int,
    status_data: schemas.TaskStatusUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Join Task and Project to verify ownership
    task = db.query(models.Task).join(models.Project).filter(
        models.Task.id == task_id,
        models.Project.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    old_status = task.status
    task.status = status_data.status
    db.commit()
    db.refresh(task)

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        project_id=task.project_id,
        description=f"Moved task '{task.title}' from {old_status} to {task.status}"
    )
    db.add(activity)
    db.commit()

    return task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Join Task and Project to verify ownership
    task = db.query(models.Task).join(models.Project).filter(
        models.Task.id == task_id,
        models.Project.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    task_title = task.title
    project_id = task.project_id

    db.delete(task)
    db.commit()

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        project_id=project_id,
        description=f"Deleted task '{task_title}'"
    )
    db.add(activity)
    db.commit()

    return
