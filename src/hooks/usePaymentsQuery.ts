import type { PaymentsQueryParams } from "../api/payments";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPayments } from "../api/payments";

export const usePaymentsQuery = (params: PaymentsQueryParams) =>
    useQuery({
        queryKey: ["payments", params],
        queryFn: ({ signal }) => fetchPayments(params, signal),
        placeholderData: keepPreviousData,
    });
