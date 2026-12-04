from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from .database import Base, SessionLocal, engine
from .models import User
from .security import hash_password


def main():
    try:
        email = TypeAdapter(EmailStr).validate_python(input("Email: ").strip()).lower()
    except ValidationError:
        raise SystemExit("Некорректный email")

    password = getpass("Пароль: ")
    if len(password) < 8 or len(password.encode("utf-8")) > 72:
        raise SystemExit("Пароль должен содержать не менее 8 символов и не более 72 байт")
    if password != getpass("Повторите пароль: "):
        raise SystemExit("Пароли не совпадают")

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == email)):
            raise SystemExit("Аккаунт с таким email уже существует")
        db.add(User(name="Администратор", email=email, password_hash=hash_password(password), role="admin"))
        try:
            db.commit()
        except IntegrityError:
            raise SystemExit("Аккаунт с таким email уже существует")
    print("Аккаунт администратора создан")


if __name__ == "__main__":
    main()
