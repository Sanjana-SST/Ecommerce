
from sqlalchemy import (
    Boolean,
    Column,
    Integer,
    String,
    Float,
    Text,
    JSON,
    ForeignKey,
    DateTime,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


# =========================
# PRODUCT MODEL
# =========================

class Product(Base):
    __tablename__ = "products"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    rating = Column(Float, default=0)
    reviews = Column(Integer, default=0)
    description = Column(Text)
    specifications = Column(JSON)
    discount = Column(Float, default=0)
    image = Column(String(500))

    status = Column(
        Boolean,
        default=True,
        nullable=False
    )


# =========================
# ORDER MODEL
# =========================

class Order(Base):
    __tablename__ = "orders"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    order_number = Column(String(50), unique=True, nullable=False)
    customer_name = Column(String(150), nullable=False)
    phone = Column(String(15), nullable=False)
    email = Column(String(150), nullable=False)
    delivery_address = Column(Text, nullable=False)
    subtotal = Column(Float, nullable=False)
    delivery_charge = Column(Float, default=50.0)
    total_amount = Column(Float, nullable=False)
    status = Column(String(50), default="Placed")
    order_date = Column(DateTime, server_default=func.now())

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )


# =========================
# ORDER ITEM MODEL
# =========================

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    order_id = Column(
        Integer,
        ForeignKey("orders.id"),
        nullable=False
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    product_name = Column(String(150), nullable=False)
    price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    line_total = Column(Float, nullable=False)

    order = relationship(
        "Order",
        back_populates="items"
    )


# =========================
# USER MODEL
# =========================

class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(20))
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="customer")
    is_active = Column(Boolean, default=True)


# =========================
# SESSION MODEL
# =========================

class Session(Base):
    __tablename__ = "sessions"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    token_hash = Column(
        String(64),
        unique=True,
        nullable=False,
        index=True
    )

    expires_at = Column(
        DateTime,
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )

    user = relationship("User")


# =========================
# CATEGORY MODEL
# =========================

class Category(Base):
    __tablename__ = "categories"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    name = Column(String(100), unique=True, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
