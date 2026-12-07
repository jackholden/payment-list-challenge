import type { ComponentPropsWithoutRef } from "react";
import type { PaymentStatus } from "../../../types/payment";
import styles from "./StatusBadge.module.css";

type StatusBadgeProps = ComponentPropsWithoutRef<"span"> & {
    status: PaymentStatus;
};

export const StatusBadge = ({
    status,
    className,
    ...props
}: StatusBadgeProps) => (
    <span
        data-status={status}
        className={className ? `${styles.badge} ${className}` : styles.badge}
        {...props}
    />
);
