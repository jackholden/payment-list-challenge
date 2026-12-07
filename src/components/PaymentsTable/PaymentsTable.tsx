import type { ReactNode } from "react";
import type { Payment } from "../../types/payment";
import type { Column } from "../ui/Table/Table";
import { PAGE_SIZE } from "../../constants";
import { I18N } from "../../constants/i18n";
import { StatusBadge } from "../ui/StatusBadge/StatusBadge";
import { Table } from "../ui/Table/Table";

const amountFormatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "medium",
});

const PAYMENT_COLUMNS: readonly Column<Payment>[] = [
    {
        id: "id",
        header: I18N.TABLE_HEADER_PAYMENT_ID,
        cell: (payment) => payment.id,
        skeletonWidth: "66%",
    },
    {
        id: "date",
        header: I18N.TABLE_HEADER_DATE,
        cell: (payment) => dateFormatter.format(new Date(payment.date)),
        skeletonWidth: "50%",
    },
    {
        id: "amount",
        header: I18N.TABLE_HEADER_AMOUNT,
        cell: (payment) => amountFormatter.format(payment.amount),
        skeletonWidth: "40%",
    },
    {
        id: "customer",
        header: I18N.TABLE_HEADER_CUSTOMER,
        cell: (payment) => payment.customerName || I18N.EMPTY_CUSTOMER,
        skeletonWidth: "60%",
    },
    {
        id: "currency",
        header: I18N.TABLE_HEADER_CURRENCY,
        cell: (payment) => payment.currency || I18N.EMPTY_CURRENCY,
        skeletonWidth: "33%",
    },
    {
        id: "status",
        header: I18N.TABLE_HEADER_STATUS,
        cell: (payment) => (
            <StatusBadge status={payment.status}>{payment.status}</StatusBadge>
        ),
        skeletonWidth: "25%",
    },
];

type PaymentsTableProps = {
    payments: readonly Payment[];
    isLoading: boolean;
    isRefreshing: boolean;
    stateContent?: ReactNode;
};

export const PaymentsTable = ({
    payments,
    isLoading,
    isRefreshing,
    stateContent,
}: PaymentsTableProps) => (
    <Table
        columns={PAYMENT_COLUMNS}
        data={payments}
        getRowKey={(payment) => payment.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        loadingRowCount={PAGE_SIZE}
        emptyMessage={I18N.NO_PAYMENTS_FOUND}
        stateContent={stateContent}
    />
);
