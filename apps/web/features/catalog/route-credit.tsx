import credits from "./route-credits.json";
export function RouteCredit({ name }: { name: string }) {
  if (!Object.hasOwn(credits, name)) return null;
  const credit = credits[name as keyof typeof credits];
  return (
    <small className="route-credit">
      <a href={credit.source} target="_blank" rel="noreferrer">
        {credit.title} · {credit.creator}
      </a>
      {" · "}
      <a href={credit.terms} target="_blank" rel="noreferrer">
        {credit.licence}
      </a>{" "}
      (cropped WebP)
    </small>
  );
}
