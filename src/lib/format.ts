const london = { timeZone: "Europe/London" } as const;

/** e.g. "Friday 11 December, 16:00 GMT" */
export function formatDeadline(d: Date): string {
  const day = d.toLocaleDateString("en-GB", { ...london, weekday: "long", day: "numeric", month: "long" });
  const time = d.toLocaleTimeString("en-GB", { ...london, hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
  return `${day}, ${time}`;
}
