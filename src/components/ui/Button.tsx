import type { ButtonHTMLAttributes } from "react";
import styles from "./ui.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

export function Button({ variant = "secondary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={props.type ?? "button"}
      className={`${styles.button} ${variant !== "secondary" ? styles[variant] : ""} ${className}`}
      {...props}
    />
  );
}
