
import json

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
# FORMAT PRODUCT RESPONSE
# =====================================

def format_product(product):
    specifications = product.specifications

    if isinstance(specifications, str):
        try:
            specifications = json.loads(specifications)
        except (json.JSONDecodeError, TypeError):
            specifications = {}

    return {
        "id": product.id,
        "name": product.name,
        "category": product.category,
        "price": product.price,
        "stock": product.stock,
        "rating": product.rating,
        "reviews": product.reviews,
        "description": product.description,
        "specifications": specifications or {},
        "discount": product.discount,
        "image": product.image,
        "status": product.status
    }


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

    products = query.all()

    return [
        format_product(product)
        for product in products
    ]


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

    return format_product(product)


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
    data = product_data.model_dump()

    if isinstance(data.get("specifications"), str):
        try:
            data["specifications"] = json.loads(
                data["specifications"]
            )
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=422,
                detail="Specifications must contain valid JSON"
            )

    product = Product(**data)

    try:
        db.add(product)
        db.commit()
        db.refresh(product)

        return format_product(product)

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

    if isinstance(product_data.get("specifications"), str):
        try:
            product_data["specifications"] = json.loads(
                product_data["specifications"]
            )
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=422,
                detail="Specifications must contain valid JSON"
            )

    try:
        for field, value in product_data.items():
            setattr(product, field, value)

        db.commit()
        db.refresh(product)

        return format_product(product)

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
