import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cx } from "../cx";
import styles from "./Field.module.css";

interface FieldShellProps {
  label: string;
  /** Zorunlu/opsiyonel metinle belirtilir; yalniz renk/yildiz yetmez. */
  required?: boolean;
  help?: ReactNode;
  error?: ReactNode;
}

type FieldControlProps = FieldShellProps & { multiline?: false } & Omit<InputHTMLAttributes<HTMLInputElement>, "required">;
type FieldTextareaProps = FieldShellProps & { multiline: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "required">;

export function Field(props: FieldControlProps | FieldTextareaProps) {
  const { label, required = false, help, error, className, multiline, ...control } = props;
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: cx(styles.control, error ? styles.invalid : false),
  };

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label} <span className={styles.requirement}>{required ? "(zorunlu)" : "(isteğe bağlı)"}</span>
      </label>
      {help && <p id={helpId} className={styles.help}>{help}</p>}
      {multiline ? (
        <textarea {...common} {...(control as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input {...common} {...(control as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {error && <p id={errorId} className={styles.error}>{error}</p>}
    </div>
  );
}
