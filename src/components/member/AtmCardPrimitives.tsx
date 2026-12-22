import { cn } from "@/lib/cn";

export type ChipVariant = "platinum" | "gold" | "gunmetal";

/** Realistic brushed-metal EMV smart chip SVG for luxury member ATM cards. */
export function EmvChip({
  variant = "platinum",
  idPrefix = "card",
}: {
  variant?: ChipVariant;
  idPrefix?: string;
}) {
  const gradId = `emv-${idPrefix}-${variant}`;
  const stops =
    variant === "gold"
      ? ["#fbf0c4", "#dcb95a", "#b68829"]
      : variant === "gunmetal"
        ? ["#e2e8f0", "#94a3b8", "#64748b"]
        : ["#ffffff", "#d1d5db", "#9ca3af"];

  return (
    <svg
      width="34"
      height="25"
      viewBox="0 0 34 25"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="34" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="52%" stopColor={stops[1]} />
          <stop offset="100%" stopColor={stops[2]} />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="33" height="24" rx="5" fill={`url(#${gradId})`} stroke="rgba(0,0,0,0.22)" />
      <path
        d="M11 0.8V24.2M23 0.8V24.2M0.8 8.5H11M0.8 16.5H11M23 8.5H33.2M23 16.5H33.2M11 12.5H23"
        stroke="rgba(17,19,23,0.34)"
        strokeWidth="0.9"
      />
      <rect x="13.5" y="9" width="7" height="7" rx="1.6" stroke="rgba(17,19,23,0.34)" strokeWidth="0.9" />
    </svg>
  );
}

/** Contactless NFC wireless waves icon. */
export function ContactlessIcon({ className }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d="M8.5 14.8a4.2 4.2 0 0 0 0-5.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M11.8 17a7.5 7.5 0 0 0 0-10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M15.2 19.2a10.8 10.8 0 0 0 0-14.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

/** Formats an ISO date string (YYYY-MM-DD) as MM/YY for card validity display. */
export function formatValidThru(isoDate: string) {
  const parts = isoDate.split("-");
  if (parts.length >= 2) {
    return `${parts[1]}/${parts[0].slice(-2)}`;
  }
  return "04/27";
}
