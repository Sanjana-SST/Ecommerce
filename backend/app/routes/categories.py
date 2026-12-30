
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Category
from app.schemas import (
    CategoryCreate,
    CategoryResponse
)

router = APIRouter(
    prefix="/api",
    tags=["Categories"]
)


# =========================
# GET ALL CATEGORIES
# =========================

@router.get(
    "/categories",
    response_model=list[CategoryResponse]
)
def get_categories(db: Session = Depends(get_db)):

    return db.query(Category).order_by(
        Category.id.asc()
    ).all()


# =========================
# ADD CATEGORY
# =========================

@router.post(
    "/categories",
    response_model=CategoryResponse,
    status_code=201
)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db)
):

    name = category_data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Category name cannot be empty"
        )

    existing = db.query(Category).filter(
        func.lower(Category.name) == name.lower()
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Category already exists"
        )

    category = Category(
        name=name,
        is_active=True
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


# =========================
# UPDATE CATEGORY
# NAME AND ACTIVE STATUS
# =========================

@router.put(
    "/categories/{category_id}",
    response_model=CategoryResponse
)
def update_category(
    category_id: int,
    category_data: dict,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Update category name if provided
    if "name" in category_data:

        name = category_data["name"].strip()

        if not name:
            raise HTTPException(
                status_code=400,
                detail="Category name cannot be empty"
            )

        existing = db.query(Category).filter(
            func.lower(Category.name) == name.lower(),
            Category.id != category_id
        ).first()

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Category already exists"
            )

        category.name = name

    # Update active status if provided
    if "is_active" in category_data:

        if not isinstance(category_data["is_active"], bool):
            raise HTTPException(
                status_code=400,
                detail="is_active must be true or false"
            )

        category.is_active = category_data["is_active"]

    db.commit()
    db.refresh(category)

    return category


# =========================
# ACTIVATE / DEACTIVATE
# CATEGORY STATUS
# =========================

@router.patch(
    "/categories/{category_id}/status",
    response_model=CategoryResponse
)
def update_category_status(
    category_id: int,
    category_data: dict,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    if "is_active" not in category_data:
        raise HTTPException(
            status_code=400,
            detail="is_active is required"
        )

    is_active = category_data["is_active"]

    if not isinstance(is_active, bool):
        raise HTTPException(
            status_code=400,
            detail="is_active must be true or false"
        )

    category.is_active = is_active

    db.commit()
    db.refresh(category)

    return category


# =========================
# DEACTIVATE CATEGORY
# =========================

@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    category.is_active = False

    db.commit()
    db.refresh(category)

    return {
        "message": "Category deactivated successfully",
        "category": {
            "id": category.id,
            "name": category.name,
            "is_active": category.is_active
        }
    }
