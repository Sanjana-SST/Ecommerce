
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models import Product
from app.schemas import ProductCreate, ProductResponse

router = APIRouter(
    prefix="/api",
    tags=["Products"]
)


# =====================================
# GET ALL PRODUCTS
# =====================================

@router.get("/products", response_model=list[ProductResponse])
def get_products(
    search: str = None,
    category: str = None,
    sort: str = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)

    if search:
        query = query.filter(
            or_(
                Product.name.ilike(f"%{search}%"),
                Product.category.ilike(f"%{search}%")
            )
        )

    if category and category.lower() != "all":
        query = query.filter(Product.category == category)

    if sort == "price_low":
        query = query.order_by(Product.price.asc())
    elif sort == "price_high":
        query = query.order_by(Product.price.desc())

    return query.all()


# =====================================
# GET SINGLE PRODUCT
# =====================================

@router.get(
    "/products/{product_id}",
    response_model=ProductResponse
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


# =====================================
# CREATE PRODUCT
# =====================================

@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=201
)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db)
):
    product = Product(**product_data.model_dump())

    try:
        db.add(product)
        db.commit()
        db.refresh(product)

        return product

    except Exception:
        db.rollback()
        raise


# =====================================
# UPDATE PRODUCT
# =====================================

@router.put(
    "/products/{product_id}",
    response_model=ProductResponse
)
def update_product(
    product_id: int,
    product_data: dict,
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    allowed_fields = {
        "name",
        "category",
        "price",
        "stock",
        "rating",
        "reviews",
        "description",
        "specifications",
        "discount",
        "image",
        "status"
    }

    invalid_fields = set(product_data.keys()) - allowed_fields

    if invalid_fields:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid fields: {', '.join(invalid_fields)}"
        )

    if not product_data:
        raise HTTPException(
            status_code=400,
            detail="No product data provided"
        )

    try:
        for field, value in product_data.items():
            setattr(product, field, value)

        db.commit()
        db.refresh(product)

        return product

    except Exception:
        db.rollback()
        raise


# =====================================
# DEACTIVATE PRODUCT
# =====================================

@router.delete("/products/{product_id}")
def deactivate_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    try:
        product.status = False

        db.commit()
        db.refresh(product)

        return {
            "message": "Product deactivated successfully",
            "id": product.id,
            "status": product.status
        }

    except Exception:
        db.rollback()
        raise
