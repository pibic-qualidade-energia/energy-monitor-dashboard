import styles from "./ui.module.css";

export function Card({ children, className = "", ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={`${styles.card} ${className}`} {...props}>
      {children}
    </section>
  );
}
