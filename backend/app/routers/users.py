from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.put("/profile", response_model=schemas.UserOut)
def update_profile(
    profile_data: schemas.UserUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Check if username already taken by another user
    if profile_data.username and profile_data.username != current_user.username:
        existing = db.query(models.User).filter(models.User.username == profile_data.username).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )
        current_user.username = profile_data.username

    # Check if email already taken by another user
    if profile_data.email and profile_data.email != current_user.email:
        existing = db.query(models.User).filter(models.User.email == profile_data.email).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already taken"
            )
        current_user.email = profile_data.email

    db.commit()
    db.refresh(current_user)

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        description="Updated profile settings"
    )
    db.add(activity)
    db.commit()

    return current_user


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    password_data: schemas.UserPasswordChange,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify current password
    if not auth.verify_password(password_data.old_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )

    # Hash and save new password
    current_user.password_hash = auth.get_password_hash(password_data.new_password)
    db.commit()

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        description="Changed account password"
    )
    db.add(activity)
    db.commit()

    return
