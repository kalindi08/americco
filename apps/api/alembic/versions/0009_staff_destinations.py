"""Let staff review and publish destination countries (CMS-01)."""

from alembic import op

revision = "0009"
down_revision = "0008"


def upgrade() -> None:
    op.execute("GRANT SELECT ON continents TO americco_staff")
    op.execute("GRANT SELECT ON regions TO americco_staff")
    op.execute("GRANT SELECT ON content_sources TO americco_staff")
    op.execute("GRANT SELECT, INSERT ON content_revisions TO americco_staff")
    op.execute(
        "GRANT UPDATE (summary, introduction, seo_title, seo_description, featured, "
        "status, published_at, last_verified_at, updated_at) ON countries TO americco_staff"
    )


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove staff destination grants")
