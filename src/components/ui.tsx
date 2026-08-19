import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`bg-panel border border-line rounded-lg shadow-[0_1px_3px_rgba(28,36,48,0.08)] ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-gold mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="font-heading text-2xl md:text-3xl text-navy-deep font-semibold">{title}</h2>
      {description && <p className="mt-2 text-ink-soft leading-relaxed max-w-2xl">{description}</p>}
    </div>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: Record<string, string> = {
    primary: "bg-navy text-white hover:bg-navy-deep",
    secondary: "bg-white text-navy border border-navy/30 hover:bg-navy/5",
    ghost: "text-navy hover:bg-navy/5",
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-navy-deep mb-1.5">
      {children}
    </label>
  );
}

export function HelpText({ children }: { children: ReactNode }) {
  return <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">{children}</p>;
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-error-border bg-error-bg text-error-text text-sm px-4 py-3">
      {message}
    </div>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy";
