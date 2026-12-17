from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..security import create_access_token, get_current_user, hash_password, verify_password


router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_out(user: models.User) -> schemas.UserOut:
    return schemas.UserOut(
        id=user.id, name=user.name, email=user.email, role=user.role,
        company_id=user.company_id,
        is_company_owner=bool(user.company and user.company.owner_id == user.id),
    )


def new_user(payload: schemas.UserCreate, role: str, db: Session, company_id=None):
    email = payload.email.lower().strip()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(400, "Пользователь с таким email уже зарегистрирован")
    user = models.User(
        name=payload.name, email=email, password_hash=hash_password(payload.password),
        role=role, company_id=company_id,
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "Пользователь с таким email уже зарегистрирован")
    return user


def _token(user: models.User) -> schemas.Token:
    return schemas.Token(access_token=create_access_token(user.id), user=_user_out(user))


@router.post("/register/client", response_model=schemas.Token, status_code=status.HTTP_201_CREATED)
def register_client(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    user = new_user(payload, "client", db)
    db.commit()
    db.refresh(user)
    return _token(user)


@router.post("/register/company", response_model=schemas.Token, status_code=status.HTTP_201_CREATED)
def register_company(payload: schemas.CompanyRegister, db: Session = Depends(get_db)):
    user = new_user(payload, "company", db)
    company = models.Company(
        owner_id=user.id, name=payload.company_name, phone=payload.company_phone,
        description=payload.company_description.strip(), is_active=False,
    )
    db.add(company)
    db.flush()
    user.company_id = company.id
    db.commit()
    db.refresh(user)
    return _token(user)


@router.post("/login", response_model=schemas.Token)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Неверный email или пароль")
    if not user.is_enabled:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Аккаунт отключён владельцем компании")
    return _token(user)


@router.get("/me", response_model=schemas.UserOut)
def me(user: models.User = Depends(get_current_user)):
    return _user_out(user)
