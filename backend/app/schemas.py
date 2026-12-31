
import json

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    AliasChoices,
    field_validator
)
from typing import Optional, Any
from datetime import datetime


# =========================
# PRODUCT SCHEMAS
# =========================

class ProductBase(BaseModel):
    name: str
    category: str
    price: float
    stock: int = 0
    rating: float = 0
    reviews: int = 0
    description: Optional[str] = None
    specifications: Optional[dict[str, Any]] = None
    discount: float = 0
    image: Optional[str] = None
    status: bool = True

    @field_validator("specifications", mode="before")
    @classmethod
    def parse_specifications(cls, value):
        if value is None:
            return {}

        if isinstance(value, str):
            try:
                value = json.loads(value)
            except json.JSONDecodeError:
                return {}

        if not isinstance(value, dict):
            return {}

        return value


class ProductCreate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


# =========================
# ORDER SCHEMAS
# =========================

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    customer_name: str
    email: str
    phone: str

    delivery_address: str = Field(
        validation_alias=AliasChoices(
            "delivery_address",
            "address"
        )
    )

    items: list[OrderItemCreate]


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    price: float
    quantity: int
    line_total: float

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    order_number: str
    customer_name: str
    email: str
    phone: str
    delivery_address: str
    subtotal: float
    delivery_charge: Optional[float] = 50.0
    total_amount: float
    status: Optional[str] = "Placed"
    order_date: Optional[datetime] = None
    items: list[OrderItemResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


# =========================
# CATEGORY SCHEMAS
# =========================

class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class CategoryUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class CategoryResponse(BaseModel):
    id: int
    name: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
