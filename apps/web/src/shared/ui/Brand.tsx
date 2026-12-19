/** The planet with its ring and moon, as in the favicon. Decoration: the name goes next to it. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
      <ellipse
        cx="16"
        cy="16"
        rx="14"
        ry="6"
        fill="none"
        stroke="var(--color-o-accent)"
        strokeWidth="2"
        transform="rotate(-25 16 16)"
      />
      <circle cx="16" cy="16" r="6.5" fill="var(--color-o-ink)" />
      <circle cx="27" cy="9" r="2.5" fill="var(--color-o-nebula)" />
    </svg>
  );
}
