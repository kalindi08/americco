export function Brand() {
  return (
    <span className="wordmark">
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="35" cy="11" r="6" fill="var(--sun)" />
        <path fill="var(--accent)" d="M2 41 21 5l5 10-14 26z" />
        <path
          fill="currentColor"
          d="M17 41Q26 27 46 39L29 20l-5 9 7 4q-10-1-14 8"
        />
      </svg>
      <span>
        Americco <span>Holidays</span>
      </span>
    </span>
  );
}
