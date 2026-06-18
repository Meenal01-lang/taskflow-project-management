from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime, date
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=100)

class UserLogin(BaseModel):
    username: str
    password: str

class UserUpdate(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None

class UserPasswordChange(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=6, max_length=100)

class UserOut(UserBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None
    username: Optional[str] = None


# Task Schemas
class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None
    priority: str = Field("Medium", pattern="^(Low|Medium|High)$")
    status: str = Field("Todo", pattern="^(Todo|In Progress|Done)$")
    due_date: date

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = None
    priority: Optional[str] = Field(None, pattern="^(Low|Medium|High)$")
    status: Optional[str] = Field(None, pattern="^(Todo|In Progress|Done)$")
    due_date: Optional[date] = None

class TaskStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Todo|In Progress|Done)$")

class TaskOut(TaskBase):
    id: int
    project_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Project Schemas
class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None
    status: str = Field("Planning", pattern="^(Planning|Active|Completed)$")
    start_date: date
    end_date: date

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(Planning|Active|Completed)$")
    start_date: Optional[date] = None
    end_date: Optional[date] = None

class ProjectOut(ProjectBase):
    id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)

class ProjectDetailsOut(ProjectOut):
    tasks: List[TaskOut] = []

    model_config = ConfigDict(from_attributes=True)


# Activity Log Schemas
class ActivityLogOut(BaseModel):
    id: int
    user_id: int
    project_id: Optional[int] = None
    description: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Analytics Schemas
class DashboardSummary(BaseModel):
    total_projects: int
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    overdue_tasks: int

class MonthlyTaskCompletion(BaseModel):
    month: str
    completed: int

class StatusDistribution(BaseModel):
    status: str
    count: int

class PriorityDistribution(BaseModel):
    priority: str
    count: int

class ProjectProgress(BaseModel):
    project_id: int
    project_name: str
    status: str
    progress_percentage: int

class AnalyticsOut(BaseModel):
    summary: DashboardSummary
    monthly_tasks: List[MonthlyTaskCompletion]
    status_distribution: List[StatusDistribution]
    priority_distribution: List[PriorityDistribution]
    project_progress: List[ProjectProgress]
