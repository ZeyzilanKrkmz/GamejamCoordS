"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Dialog.module.css";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /**
   * "dialog": ortada. "drawer": mobilde alttan, genis ekranda sagdan.
   * Escape, odak hapsi ve tetikleyiciye odak donusu Radix tarafindan saglanir.
   */
  variant?: "dialog" | "drawer";
  /** Tetikleyici Radix Trigger ile baglanmadiysa odak donusu cagiran tarafta yonetilir. */
  trigger?: ReactNode;
}

export function Dialog({ open, onOpenChange, title, description, children, variant = "dialog", trigger }: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={cx(styles.content, variant === "drawer" ? styles.drawer : styles.dialog)}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
          {description && <RadixDialog.Description className={styles.description}>{description}</RadixDialog.Description>}
          <div className={styles.body}>{children}</div>
          <RadixDialog.Close className={styles.close} aria-label="Kapat">×</RadixDialog.Close>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
