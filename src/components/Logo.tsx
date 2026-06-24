export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <img
      src="/Haste.png"
      alt="Haste"
      className={`${className} rounded-full object-cover ring-1 ring-foreground/10 shadow-[0_4px_20px_-6px_color-mix(in_oklab,var(--primary)_60%,transparent)]`}
      draggable={false}
    />
  );
}
