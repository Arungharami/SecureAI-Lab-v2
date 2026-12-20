import { cn } from "cn";

/**
 * SecureAI Lab mark: an original shield outline enclosing a small
 * three-layer neural network. Not derived from any institutional logo.
 */
export function LogoMark({ className, title = "SecureAI Lab" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" role="img" aria-label={title} className={cn("size-8", className)}>
      <title>{title}</title>
      <path
        d="M16 2.5 4.5 6.8v8.4c0 7 4.8 12.4 11.5 14.3 6.7-1.9 11.5-7.3 11.5-14.3V6.8L16 2.5Z"
        className="fill-primary"
      />
      <g className="stroke-brand" strokeWidth="1.1" strokeLinecap="round" opacity="0.9">
        <path d="M10 11.5 16 9m-6 2.5L16 15m-6-3.5L16 21M10 18.5 16 9m-6 9.5L16 15m-6 3.5L16 21M16 9l6 6m-6 0h6m-6 6 6-6" fill="none" />
      </g>
      <g className="fill-primary-foreground">
        <circle cx="10" cy="11.5" r="1.6" />
        <circle cx="10" cy="18.5" r="1.6" />
        <circle cx="16" cy="9" r="1.6" />
        <circle cx="16" cy="15" r="1.6" />
        <circle cx="16" cy="21" r="1.6" />
      </g>
      <circle cx="22" cy="15" r="2" className="fill-brand" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark className="size-7 shrink-0" />
      {!compact && (
        <span className="leading-none">
          SecureAI <span className="text-brand">Lab</span>
        </span>
      )}
    </span>
  );
}
