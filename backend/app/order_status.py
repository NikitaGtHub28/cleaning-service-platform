from fastapi import HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session

from .models import Order


def change_status(
    db: Session, order: Order, expected: str, next_status: str, message: str, **fields
) -> None:
    result = db.execute(
        update(Order)
        .where(Order.id == order.id, Order.status == expected)
        .values(status=next_status, **fields)
    )
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(400, message)
    db.commit()
    db.refresh(order)
