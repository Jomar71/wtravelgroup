export function BeeIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="14" rx="4.5" ry="6" />
      <path d="M7.8 12.2h8.4M7.6 15.2h8.8" />
      <circle cx="12" cy="6.2" r="2.2" />
      <path d="M10.5 4.6L9 2.6M13.5 4.6L15 2.6" />
      <path d="M9.2 9.5C6.2 7.8 4.4 8.2 3.5 9.8c1.5.2 3.2.5 5.7 1.2M14.8 9.5c3-1.7 4.8-1.3 5.7.3-1.5.2-3.2.5-5.7 1.2" />
    </svg>
  );
}
