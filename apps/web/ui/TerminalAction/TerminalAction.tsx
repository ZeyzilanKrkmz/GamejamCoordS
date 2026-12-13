import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import styles from "./TerminalAction.module.css";

type Props = { variant?: "solid" | "outline"; children: ReactNode };

/** Terminal tarzı eylem: navigasyon için `TerminalLink`, işlem için `TerminalButton`. */
export function TerminalLink({ href, variant = "solid", children }: Props & { href: string }) {
  return <Link href={href} className={cx(styles.action, styles[variant])}>{children} [-&gt;]</Link>;
}

export function TerminalButton({ variant = "outline", children, ...rest }: Props & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return <button type="button" {...rest} className={cx(styles.action, styles[variant])}>{children} [-&gt;]</button>;
}
