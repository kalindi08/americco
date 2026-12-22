from sqlalchemy.orm import DeclarativeBase

SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$"


class Base(DeclarativeBase):
    pass
