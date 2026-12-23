"""Who may see what. Shared by destination and holiday queries."""

from unicodedata import combining, normalize

from sqlalchemy import ColumnElement, and_, func, or_

from app.destinations.models import Reviewed


def visible(model: type[Reviewed], preview: bool) -> ColumnElement[bool]:
    """Published rows; on the public preview also rows in review and labelled samples."""
    published = and_(model.status == "published", model.published_at <= func.now())
    if preview:
        return or_(published, model.status == "review")
    return and_(published, model.source != "sample")


def fold(*values: str) -> str:
    """Lower-case, accent-free text for simple, index-free substring search."""
    words = " ".join(value.strip() for value in values if value)
    return "".join(c for c in normalize("NFD", words.casefold()) if not combining(c))[:400]
