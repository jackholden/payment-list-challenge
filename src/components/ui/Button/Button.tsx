import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type ButtonProps = ComponentProps<"button"> & {
    variant?: "primary" | "secondary";
    loading?: boolean;
};

export const Button = ({
    variant = "primary",
    loading = false,
    className,
    children,
    onClick,
    type = "button",
    ...rest
}: ButtonProps) => {
    return (
        <button
            {...rest}
            aria-disabled={loading || undefined}
            className={`${styles.button} ${styles[variant]}${className ? ` ${className}` : ""}`}
            onClick={(event) => {
                if (loading) {
                    event.preventDefault();
                    return;
                }
                onClick?.(event);
            }}
            type={type}
        >
            {loading && <span className={styles.spinner} aria-hidden="true" />}
            {children}
        </button>
    );
};
