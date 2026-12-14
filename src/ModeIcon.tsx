import type { Mode } from "./model";
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="2" />
      <ellipse
        cx="32"
        cy="32"
        rx="11"
        ry="24"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 32h48M13 18c12 7 26 7 38 0M13 46c12-7 26-7 38 0"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="48" cy="18" r="4" fill="currentColor" />
    </svg>
  );
}
export function ModeIcon({
  mode,
  className = "",
}: {
  mode: Mode;
  className?: string;
}) {
  return (
    <img
      className={`mode-icon ${className}`}
      src={`${import.meta.env.BASE_URL}icons/${mode}.svg`}
      width={30}
      height={30}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
