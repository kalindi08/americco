import logo from "./logo-lockup.webp";

export function Brand() {
  return (
    <span className="wordmark">
      <picture>
        <img
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt="Americco Holidays"
        />
      </picture>
    </span>
  );
}
