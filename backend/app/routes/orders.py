
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Product, Order, OrderItem
from app.schemas import OrderCreate, OrderResponse


router = APIRouter(prefix="/api", tags=["Orders"])

DELIVERY_CHARGE = 50.0


# =====================================
# FORMAT ORDER
# =====================================

def format_order(order):
    return {
        "id": order.id,
        "order_number": order.order_number,
        "customer_name": order.customer_name,
        "phone": order.phone,
        "email": order.email,
        "delivery_address": order.delivery_address,
        "subtotal": order.subtotal,
        "delivery_charge": order.delivery_charge,
        "total_amount": order.total_amount,
        "status": order.status,
        "order_date": order.order_date,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product_name,
                "price": item.price,
                "quantity": item.quantity,
                "line_total": item.line_total,
            }
            for item in order.items
        ],
    }


# =====================================
# CREATE ORDER
# =====================================

@router.post(
    "/orders",
    response_model=OrderResponse,
    status_code=201
)
def place_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db)
):
    try:
        if not order_data.items:
            raise HTTPException(
                status_code=400,
                detail="Order must contain at least one product"
            )

        quantities = {}

        for item in order_data.items:
            quantities[item.product_id] = (
                quantities.get(item.product_id, 0) + item.quantity
            )

        subtotal = 0.0
        order_items = []

        for product_id, quantity in quantities.items():

            product = (
                db.query(Product)
                .filter(Product.id == product_id)
                .with_for_update()
                .first()
            )

            if not product:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {product_id} not found"
                )

            if not product.status:
                raise HTTPException(
                    status_code=400,
                    detail=f"{product.name} is unavailable"
                )

            if (product.stock or 0) < quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {product.name}"
                )

            original_price = float(product.price)
            discount = float(product.discount or 0)

            price = round(
                original_price - (original_price * discount / 100),
                2
            )

            line_total = round(price * quantity, 2)
            subtotal += line_total

            order_items.append({
                "product": product,
                "quantity": quantity,
                "price": price,
                "line_total": line_total,
            })

        subtotal = round(subtotal, 2)
        total_amount = round(subtotal + DELIVERY_CHARGE, 2)

        order = Order(
            order_number=f"ORD-{uuid4().hex[:10].upper()}",
            customer_name=order_data.customer_name,
            phone=order_data.phone,
            email=order_data.email,
            delivery_address=order_data.delivery_address,
            subtotal=subtotal,
            delivery_charge=DELIVERY_CHARGE,
            total_amount=total_amount,
            status="Placed",
        )

        db.add(order)
        db.flush()

        for item in order_items:
            product = item["product"]

            new_item = OrderItem(
                order_id=order.id,
                product_id=product.id,
                product_name=product.name,
                price=item["price"],
                quantity=item["quantity"],
                line_total=item["line_total"],
            )

            db.add(new_item)

            product.stock -= item["quantity"]

        db.commit()

        saved_order = (
            db.query(Order)
            .options(joinedload(Order.items))
            .filter(Order.id == order.id)
            .first()
        )

        return format_order(saved_order)

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise


# =====================================
# GET ALL ORDERS
# =====================================

@router.get(
    "/orders",
    response_model=list[OrderResponse]
)
def get_orders(
    email: str | None = None,
    db: Session = Depends(get_db)
):

    query = db.query(Order).options(
        joinedload(Order.items)
    )

    if email:
        query = query.filter(Order.email == email)

    orders = (
        query
        .order_by(Order.order_date.desc())
        .all()
    )

    return [format_order(order) for order in orders]


# =====================================
# GET SINGLE ORDER
# =====================================

@router.get(
    "/orders/{order_id}",
    response_model=OrderResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return format_order(order)


# =====================================
# UPDATE ORDER STATUS
# =====================================

@router.patch(
    "/orders/{order_id}/status",
    response_model=OrderResponse
)
def update_order_status(
    order_id: int,
    status_data: dict,
    db: Session = Depends(get_db)
):

    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    new_status = status_data.get("status")

    allowed_statuses = [
        "Placed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid order status"
        )

    try:
        order.status = new_status

        db.commit()
        db.refresh(order)

        return format_order(order)

    except Exception:
        db.rollback()
        raise
