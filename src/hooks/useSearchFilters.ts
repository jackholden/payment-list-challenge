import type { Currency } from "../constants";
import { useSyncExternalStore } from "react";
import { isCurrency } from "../constants";

export type SearchFilters = {
    query: string;
    currency: Currency | "";
};

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("popstate", listener);

    return () => {
        listeners.delete(listener);
        window.removeEventListener("popstate", listener);
    };
};

const getSnapshot = () => window.location.search;

export const parseFilters = (search: string): SearchFilters => {
    const params = new URLSearchParams(search);
    const currency = params.get("currency");

    return {
        query: params.get("search")?.trim() ?? "",
        currency: isCurrency(currency) ? currency : "",
    };
};

const setFilters = ({ query, currency }: SearchFilters) => {
    const params = new URLSearchParams(window.location.search);
    const trimmedQuery = query.trim();

    if (trimmedQuery) params.set("search", trimmedQuery);
    else params.delete("search");

    if (currency) params.set("currency", currency);
    else params.delete("currency");

    const nextSearch = params.size > 0 ? `?${params}` : "";
    if (nextSearch === window.location.search) return;

    window.history.pushState(null, "", `${window.location.pathname}${nextSearch}`);
    listeners.forEach((listener) => listener());
};

export const useSearchFilters = () => {
    const search = useSyncExternalStore(subscribe, getSnapshot);

    return [parseFilters(search), setFilters] as const;
};
