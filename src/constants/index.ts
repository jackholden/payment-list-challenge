export const API_URL = "/api/payments";

export const PAGE_SIZE = 5;

export const CURRENCIES = [
    "USD", "EUR", "GBP", "AUD", "CAD", "ZAR", "JPY", "CZK"
] as const;

export type Currency = (typeof CURRENCIES)[number];

export const isCurrency = (value: unknown): value is Currency =>
    CURRENCIES.includes(value as Currency);
