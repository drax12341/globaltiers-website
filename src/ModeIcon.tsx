import type { Mode } from "./model";
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path d="m32 5 24 27-24 27L8 32Z" stroke="currentColor" strokeWidth="2" />
      <path
        d="m32 14 16 18-16 18-16-18Z"
        fill="currentColor"
        fillOpacity=".12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M32 14v36M16 32h32M22 22l20 20M42 22 22 42"
        stroke="currentColor"
        strokeOpacity=".5"
      />
      <path d="m32 24 7 8-7 8-7-8Z" fill="currentColor" />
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
