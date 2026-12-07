import { useState } from "react";
import { ApiError } from "../api/payments";
import { PAGE_SIZE } from "../constants";
import { I18N } from "../constants/i18n";
import { usePaymentsQuery } from "../hooks/usePaymentsQuery";
import { useSearchFilters } from "../hooks/useSearchFilters";
import { Container, Title } from "./ui/primitives";
import { ErrorState } from "./ErrorState/ErrorState";
import { PaymentsTable } from "./PaymentsTable/PaymentsTable";
import { SearchBar } from "./SearchBar/SearchBar";
import styles from "./PaymentsPage.module.css";

const getErrorDetails = (error: unknown) => {
    if (error instanceof ApiError) {
        if (error.status === 404) {
            return {
                title: I18N.PAYMENT_NOT_FOUND,
                description: I18N.PAYMENT_NOT_FOUND_HELP,
                variant: "notFound",
                canRetry: false,
            } as const;
        }

        if (error.status >= 500) {
            return {
                title: I18N.SOMETHING_WENT_WRONG,
                description: I18N.INTERNAL_SERVER_ERROR,
                variant: "error",
                canRetry: true,
            } as const;
        }
    }

    return {
        title: I18N.SOMETHING_WENT_WRONG,
        variant: "error",
        canRetry: true,
    } as const;
};

type ErrorDetails = ReturnType<typeof getErrorDetails>;

export const PaymentsPage = () => {
    const [filters, setFilters] = useSearchFilters();
    const {
        data,
        error,
        isError,
        isFetching,
        isPending,
        refetch,
    } = usePaymentsQuery({
        page: 1,
        pageSize: PAGE_SIZE,
        search: filters.query || undefined,
        currency: filters.currency || undefined,
    });
    const payments = data?.payments ?? [];
    const errorDetails = isError ? getErrorDetails(error) : null;

    const showSkeleton = isPending && !data;
    const isRefreshing = isFetching && !showSkeleton;

    const [retryError, setRetryError] = useState<ErrorDetails | null>(null);
    const visibleErrorDetails = errorDetails ?? retryError;

    const handleRetry = () => {
        if (!errorDetails) {
            return;
        }
        setRetryError(errorDetails);
        void refetch().finally(() => setRetryError(null));
    };

    return (
        <Container className={styles.page}>
            <Title>{I18N.PAGE_TITLE}</Title>
            <SearchBar filters={filters} onSearch={setFilters} />
            <PaymentsTable
                payments={payments}
                isLoading={showSkeleton && !visibleErrorDetails}
                isRefreshing={isRefreshing}
                stateContent={
                    visibleErrorDetails ? (
                        <ErrorState
                            title={visibleErrorDetails.title}
                            description={visibleErrorDetails.description}
                            variant={visibleErrorDetails.variant}
                            onRetry={
                                visibleErrorDetails.canRetry ? handleRetry : undefined
                            }
                            isRetrying={retryError !== null}
                        />
                    ) : undefined
                }
            />
        </Container>
    );
};
