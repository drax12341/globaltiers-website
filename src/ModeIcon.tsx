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
const shapes: Record<Exclude<Mode, "overall">, React.ReactNode> = {
  sword: (
    <>
      <path d="m19 3 10 0 0 10-13 13-9-9Z" fill="#bde6ec" />
      <path d="m24 3 5 0 0 5-15 15-3-3Z" fill="#65b6c8" />
      <path d="m8 17 10 10-3 3L5 20Z" fill="#8593bc" />
      <path d="m9 24 3 3-5 5-4-4Z" fill="#a27a62" />
    </>
  ),
  axe: (
    <>
      <path d="m21 3 8 8-4 8-5 1-8-8 1-5Z" fill="#90d7ea" />
      <path d="m14 4 7-1 0 8 8 0-4 8-4-7-9 0Z" fill="#c1edf1" />
      <path d="m19 14 4 4L9 32l-5-5Z" fill="#a68162" />
      <path d="m19 14 2 2L6 30l-2-3Z" fill="#d5b78c" />
    </>
  ),
  mace: (
    <>
      <path d="M10 1h16v5h5v13h-5v5H10v-5H5V6h5Z" fill="#9dacce" />
      <path d="M10 1h16v5H10Zm-5 5h5v13H5Z" fill="#c5d2ec" />
      <path d="M11 8h14v10H11Z" fill="#65759d" />
      <path d="m16 24 6 0-2 8h-5Z" fill="#9a806f" />
    </>
  ),
  crystal: (
    <>
      <path d="m16 1 11 13-11 13L5 14Z" fill="#dd9ce9" />
      <path d="m16 1 0 26-11-13Z" fill="#a66bdb" />
      <path d="m16 1 5 13-5 13-5-13Z" fill="#f2c8f7" />
      <path d="M6 27h20v5H6Z" fill="#6c668c" />
      <path d="M9 24h14v4H9Z" fill="#aaa0c3" />
    </>
  ),
  netpot: (
    <>
      <path d="M12 1h10v5H12Zm2 5h6v7l7 7v9H7v-9l7-7Z" fill="#bcb3d3" />
      <path d="M10 22h14v7H10Z" fill="#ed7798" />
      <path d="M13 18h8v4h-8Z" fill="#ffb5ce" />
      <path d="M10 24h4v4h-4Z" fill="#ffe3ee" />
    </>
  ),
  diapot: (
    <>
      <path d="M12 1h10v5H12Zm2 5h6v7l7 7v9H7v-9l7-7Z" fill="#afccdf" />
      <path d="M10 22h14v7H10Z" fill="#5bbcd9" />
      <path d="M13 18h8v4h-8Z" fill="#8fe8ed" />
      <path d="M10 24h4v4h-4Z" fill="#e2ffff" />
    </>
  ),
  uhc: (
    <>
      <path d="M15 7h3V2h5v4h-5v3l8 3 4 10-6 10H9L3 22l4-10Z" fill="#dca94d" />
      <path d="M7 12h8v15H9L5 21Z" fill="#ffe6a3" />
      <path d="M18 10h7l4 10-5 10h-6Z" fill="#c18b3b" />
      <path d="M18 3h7v4h-7Z" fill="#a7c87d" />
    </>
  ),
  smp: (
    <>
      <path d="m16 2 12 4 2 17-14 9L2 23 4 6Z" fill="#84beaa" />
      <path d="m16 6 8 3 2 12-10 7L6 21 8 9Z" fill="#4f8d86" />
      <path d="M14 7h4v18h-4ZM8 13h16v4H8Z" fill="#d0e8bf" />
    </>
  ),
};
export function ModeIcon({
  mode,
  className = "",
}: {
  mode: Mode;
  className?: string;
}) {
  return mode === "overall" ? (
    <Mark className={"mode-icon " + className} />
  ) : (
    <svg
      className={"mode-icon " + className}
      viewBox="0 0 34 34"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g transform="translate(1 1)">{shapes[mode]}</g>
    </svg>
  );
}
