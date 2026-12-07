import type { Currency } from "../constants";
import type { PaymentSearchResponse } from "../types/payment";
import * as v from "valibot";
import { API_URL } from "../constants";
import { PaymentSearchResponseSchema } from "../types/payment";

export type PaymentsQueryParams = {
    page: number;
    pageSize: number;
    search?: string;
    currency?: Currency;
};

export class ApiError extends Error {
    readonly status: number;

    constructor(status: number) {
        super(`Request failed with status ${status}`);
        this.name = "ApiError";
        this.status = status;
    }
}

export const fetchPayments = async (
    params: PaymentsQueryParams,
    signal?: AbortSignal,
): Promise<PaymentSearchResponse> => {
    const searchParams = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize),
    });

    if (params.search) searchParams.set("search", params.search);
    if (params.currency) searchParams.set("currency", params.currency);

    const response = await fetch(`${API_URL}?${searchParams}`, { signal });

    if (!response.ok) {
        throw new ApiError(response.status);
    }

    return v.parse(PaymentSearchResponseSchema, await response.json());
};
