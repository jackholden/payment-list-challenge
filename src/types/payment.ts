import * as v from "valibot";
import { CURRENCIES } from "../constants";

export const PAYMENT_STATUSES = ["completed", "pending", "failed", "refunded"] as const;

export const PaymentSchema = v.object({
    id: v.string(),
    customerName: v.string(),
    amount: v.number(),
    customerAddress: v.string(),
    currency: v.picklist(CURRENCIES),
    status: v.picklist(PAYMENT_STATUSES),
    date: v.pipe(v.string(), v.isoTimestamp()),
    description: v.string(),
});

export const PaymentSearchResponseSchema = v.object({
    payments: v.array(PaymentSchema),
    total: v.pipe(v.number(), v.integer(), v.minValue(0)),
    page: v.pipe(v.number(), v.integer(), v.minValue(1)),
    pageSize: v.pipe(v.number(), v.integer(), v.minValue(1)),
});

export type Payment = v.InferOutput<typeof PaymentSchema>;
export type PaymentStatus = Payment["status"];
export type PaymentSearchResponse = v.InferOutput<typeof PaymentSearchResponseSchema>;
