const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Tehran",
});

export function Today({ now }: { now: Date }) {
  const parts = formatter.formatToParts(now);
  const part = (kind: Intl.DateTimeFormatPartTypes) => parts.find(({ type }) => type === kind)?.value;
  return (
    <time className="admin-today" dateTime={now.toISOString()} aria-label={formatter.format(now)}>
      <strong>{part("day")}</strong>
      <span>{part("weekday")}<small>{part("month")} {part("year")}</small></span>
    </time>
  );
}
