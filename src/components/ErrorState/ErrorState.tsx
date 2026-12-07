import type { ErrorIconVariant } from "./ErrorIcon";
import { I18N } from "../../constants/i18n";
import { Button } from "../ui/Button/Button";
import { ErrorIcon } from "./ErrorIcon";
import styles from "./ErrorState.module.css";

type ErrorStateProps = {
    title: string;
    description?: string;
    variant: ErrorIconVariant;
    onRetry?: () => void;
    isRetrying?: boolean;
};

export const ErrorState = ({
    title,
    description,
    variant,
    onRetry,
    isRetrying = false,
}: ErrorStateProps) => (
    <div className={styles.state} role="alert">
        <ErrorIcon variant={variant} />

        <h2 className={styles.title}>{title}</h2>

        {description && <p className={styles.message}>{description}</p>}

        {onRetry && (
            <Button className={styles.retry} loading={isRetrying} onClick={onRetry}>
                {isRetrying ? I18N.RETRYING : I18N.TRY_AGAIN}
            </Button>
        )}
    </div>
);
