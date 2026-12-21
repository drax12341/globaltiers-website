export function LiveSignal({ live, label }: { live: boolean; label?: string }) {
  return (
    <i
      className="live-signal"
      data-live={live}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}
