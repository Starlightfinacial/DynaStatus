export const TIME_ZONES_ID = "time-zones";

/** Suggestions for every time zone box on the page. */
export function TimeZones() {
  return (
    <datalist id={TIME_ZONES_ID}>
      {["UTC", ...Intl.supportedValuesOf("timeZone").filter((zone) => zone !== "UTC")].map((zone) => (
        <option key={zone} value={zone} />
      ))}
    </datalist>
  );
}
