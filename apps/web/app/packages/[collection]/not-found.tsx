import Link from "next/link";

export default function MissingCollection() {
  return (
    <div className="page-band">
      <div className="container-page">
        <h1>Collection not found</h1>
        <p className="lede">
          That package collection is not part of the public catalogue.
        </p>
        <Link href="/holidays" prefetch={false} className="text-action">
          Browse holiday packages
        </Link>
      </div>
    </div>
  );
}
