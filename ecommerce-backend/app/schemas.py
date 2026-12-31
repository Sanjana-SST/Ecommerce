
from pydantic import BaseModel, ConfigDict
from typing import Optional, Any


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


class ProductCreate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
