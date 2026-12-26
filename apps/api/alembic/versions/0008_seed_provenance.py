"""Let the seed role fill empty photo credits and incomplete research URLs."""

from alembic import op

revision = "0008"
down_revision = "0007"


def upgrade() -> None:
    op.execute("GRANT SELECT (storage_key, licence, creator) ON media_assets TO americco_seed")
    op.execute("GRANT UPDATE (licence, creator) ON media_assets TO americco_seed")
    op.execute("GRANT SELECT (source, status, source_urls) ON packages TO americco_seed")
    op.execute("GRANT UPDATE (source_urls) ON packages TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove seed provenance grants")
