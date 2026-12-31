
from datetime import UTC, datetime, timedelta
import hashlib
import secrets

from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    Response,
    Request
)
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.database import get_db
from app.models import User, Session as DBSession
from app.security import hash_password, verify_password


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# =========================
# SESSION CONFIGURATION
# =========================

SESSION_EXPIRE_HOURS = 2
SESSION_COOKIE_NAME = "session_id"


# =========================
# REQUEST SCHEMAS
# =========================

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# =========================
# SESSION FUNCTIONS
# =========================

def generate_session_token():
    return secrets.token_urlsafe(32)


def hash_session_token(token: str):
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


def create_user_session(
    db: Session,
    user: User
):
    session_token = generate_session_token()

    token_hash = hash_session_token(session_token)

    expires_at = datetime.now(UTC).replace(
        tzinfo=None
    ) + timedelta(hours=SESSION_EXPIRE_HOURS)

    new_session = DBSession(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expires_at
    )

    db.add(new_session)
    db.commit()

    return session_token


# =========================
# SET SESSION COOKIE
# =========================

def set_session_cookie(
    response: Response,
    session_token: str
):
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_token,
        max_age=SESSION_EXPIRE_HOURS * 60 * 60,
        httponly=True,
        secure=False,  # True in HTTPS production
        samesite="lax",
        path="/"
    )


def get_session_token(request: Request):
    authorization = request.headers.get("authorization", "")
    scheme, separator, token = authorization.partition(" ")

    if separator and scheme.lower() == "bearer" and token:
        return token

    return request.cookies.get(SESSION_COOKIE_NAME)


# =========================
# CUSTOMER REGISTRATION
# =========================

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


# =========================
# ADMIN REGISTRATION
# =========================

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


# =========================
# CUSTOMER LOGIN
# =========================

@router.post("/login")
def login_customer(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == str(data.email),
        User.role == "customer"
    ).first()

    if (
        not user
        or not user.is_active
        or not verify_password(
            data.password,
            user.hashed_password
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    session_token = create_user_session(db, user)

    set_session_cookie(response, session_token)

    return {
        "message": "Customer login successful",
        "session_token": session_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


# =========================
# ADMIN LOGIN
# =========================

@router.post("/admin/login")
def login_admin(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    admin = db.query(User).filter(
        User.email == str(data.email),
        User.role == "admin"
    ).first()

    if (
        not admin
        or not admin.is_active
        or not verify_password(
            data.password,
            admin.hashed_password
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    session_token = create_user_session(db, admin)

    set_session_cookie(response, session_token)

    return {
        "message": "Admin login successful",
        "session_token": session_token,
        "user": {
            "id": admin.id,
            "name": admin.name,
            "email": admin.email,
            "role": admin.role
        }
    }


# =========================
# GET CURRENT USER
# =========================

def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    session_token = get_session_token(request)

    if not session_token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    token_hash = hash_session_token(session_token)

    user_session = db.query(DBSession).filter(
        DBSession.token_hash == token_hash
    ).first()

    if not user_session:
        raise HTTPException(
            status_code=401,
            detail="Invalid session"
        )

    current_time = datetime.now(UTC).replace(
        tzinfo=None
    )

    if user_session.expires_at <= current_time:
        db.delete(user_session)
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Session expired"
        )

    user = db.query(User).filter(
        User.id == user_session.user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User account is inactive or unavailable"
        )

    return user


# =========================
# CHECK SESSION
# =========================

@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


# =========================
# LOGOUT
# =========================

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    authorization = request.headers.get("authorization", "")
    uses_bearer_token = authorization.lower().startswith("bearer ")
    session_token = get_session_token(request)

    if session_token:
        token_hash = hash_session_token(session_token)

        user_session = db.query(DBSession).filter(
            DBSession.token_hash == token_hash
        ).first()

        if user_session:
            db.delete(user_session)
            db.commit()

    if not uses_bearer_token:
        response.delete_cookie(
            key=SESSION_COOKIE_NAME,
            path="/",
            httponly=True,
            secure=False,
            samesite="lax"
        )

    return {
        "message": "Logged out successfully"
    }
