/** Old-city architectural icon: gabled houses flanking a church tower. */
export function CityIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1.5 20.5h21" />
      <path d="M2.5 20.5v-6.5L6 10.5l3.5 3.5v6.5" />
      <path d="M10.5 20.5V8.5h3v12" />
      <path d="M9.5 8.5 12 4.5l2.5 4" />
      <path d="M12 12.5v2" />
      <path d="M15 20.5v-5l3-3 3.5 3.5v4.5" />
    </svg>
  );
}
