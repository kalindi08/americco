"""Let staff review and publish destination cities and attractions (CMS-01)."""

from alembic import op

revision = "0010"
down_revision = "0009"


def upgrade() -> None:
    op.execute("GRANT SELECT ON attractions TO americco_staff")
    op.execute(
        "GRANT UPDATE (summary, introduction, seo_title, seo_description, featured, "
        "status, published_at, last_verified_at, updated_at) ON cities TO americco_staff"
    )
    op.execute(
        "GRANT UPDATE (summary, description, seo_title, seo_description, featured, "
        "status, published_at, last_verified_at, updated_at) ON attractions TO americco_staff"
    )


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove staff place grants")
