import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Tiklama sirasinda true: tekrar gonderimi engeller, aria-busy verir. */
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "secondary",
  loading = false,
  disabled,
  className,
  type = "button",
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.button, styles[variant], className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? undefined : onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Icon-only dugme: erisilebilir ad zorunlu. */
export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  "aria-label": string;
  children: ReactNode;
}

export function IconButton({ className, type = "button", children, ...rest }: IconButtonProps) {
  return (
    <button type={type} className={cx(styles.button, styles.icon, className)} {...rest}>
      {children}
    </button>
  );
}

/** Navigasyon eylemi: link semantiği, düğme görünümü. */
export function ButtonLink({
  variant = "secondary", className, href, children,
}: { variant?: ButtonVariant; className?: string; href: string; children: ReactNode }) {
  return (
    <Link href={href} className={cx(styles.button, styles[variant], styles.link, className)}>
      {children}
    </Link>
  );
}
