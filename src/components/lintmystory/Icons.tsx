/* Status symbols with distinct shapes – never colour alone. */
import type { ChipStatus } from "./view";

export function StatusIcon({ status, size = 16 }: { status: ChipStatus; size?: number }) {
  switch (status) {
    case "ok":
      return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" data-shape="tick">
          <circle cx="8" cy="8" r="7" fill="#5FA38F" />
          <path d="M4.8 8.2l2.1 2.1 4.3-4.6" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "hin":
      return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" data-shape="square">
          <rect x="1" y="1" width="14" height="14" rx="2" fill="#C97B4A" />
          <path d="M8 4.2v4.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="11.6" r="1.1" fill="#FFFFFF" />
        </svg>
      );
    case "fra":
      return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" data-shape="circle">
          <circle cx="8" cy="8" r="6.8" fill="none" stroke="#4A6B70" strokeWidth="1.5" />
          <path d="M6.1 6.3a1.95 1.95 0 1 1 2.7 1.8c-.5.2-.8.6-.8 1.1v.4" fill="none" stroke="#4A6B70" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="11.7" r=".9" fill="#4A6B70" />
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" data-shape="dashed">
          <circle cx="8" cy="8" r="6.8" fill="none" stroke="#6B7680" strokeWidth="1.5" strokeDasharray="2.4 2" />
          <path d="M5 8h6" stroke="#6B7680" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function InfoIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#4A6B70" strokeWidth="1.5">
      <circle cx="10" cy="10" r="8.25" />
      <path d="M10 9v5" strokeLinecap="round" />
      <circle cx="10" cy="6.3" r="1" fill="#4A6B70" stroke="none" />
    </svg>
  );
}

/** Square with minus/plus for collapsible sections. */
export function SectionToggleIcon({ open, size = 18 }: { open: boolean; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="#4A6B70" strokeWidth="1.5">
      <rect x="1" y="1" width="18" height="18" rx="2" />
      <path d="M6 10h8" />
      {!open && <path d="M10 6v8" />}
    </svg>
  );
}

export function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#4A6B70" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {open ? <path d="M4 10l4-4 4 4" /> : <path d="M4 6l4 4 4-4" />}
    </svg>
  );
}
