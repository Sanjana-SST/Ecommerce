
from datetime import UTC, datetime, timedelta

import jwt

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.database import get_db
from app.models import User
from app.security import hash_password, verify_password


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# JWT configuration
SECRET_KEY = "change-this-to-a-long-random-secret-before-deployment"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 2


# Request schemas
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# Generate JWT token
def create_token(email: str, role: str):

    payload = {
        "sub": email,
        "role": role,
        "exp": datetime.now(UTC) + timedelta(
            hours=ACCESS_TOKEN_EXPIRE_HOURS
        )
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# Customer registration
@router.post("/register")
def register_customer(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == str(data.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=data.name,
        email=str(data.email),
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role="customer",
        is_active=True
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Customer registered successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role
        }
    }


# Admin registration
@router.post("/admin/register")
def register_admin(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == str(data.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_admin = User(
        name=data.name,
        email=str(data.email),
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role="admin",
        is_active=True
    )

    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)

    return {
        "message": "Admin registered successfully",
        "user": {
            "id": new_admin.id,
            "name": new_admin.name,
            "email": new_admin.email,
            "role": new_admin.role
        }
    }


# Customer login
@router.post("/login")
def login_customer(
    data: LoginRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == str(data.email),
        User.role == "customer"
    ).first()

    if (
        not user
        or not user.is_active
        or not verify_password(data.password, user.hashed_password)
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "message": "Customer login successful",
        "token": create_token(user.email, "customer"),
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


# Admin login
@router.post("/admin/login")
def login_admin(
    data: LoginRequest,
    db: Session = Depends(get_db)
):

    admin = db.query(User).filter(
        User.email == str(data.email),
        User.role == "admin"
    ).first()

    if (
        not admin
        or not admin.is_active
        or not verify_password(data.password, admin.hashed_password)
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "message": "Admin login successful",
        "token": create_token(admin.email, "admin"),
        "user": {
            "id": admin.id,
            "name": admin.name,
            "email": admin.email,
            "role": admin.role
        }
    }
