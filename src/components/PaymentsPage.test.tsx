import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import { API_URL } from "../constants";
import { I18N } from "../constants/i18n";
import axe from "axe-core";
import { server } from "../mocks/node";
import { PaymentsPage } from "./PaymentsPage";

const renderPage = () => {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <PaymentsPage />
        </QueryClientProvider>,
    );
};

const getSearchInput = () =>
    screen.getByRole("searchbox", { name: I18N.SEARCH_LABEL });
const getCurrencySelect = () =>
    screen.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });
const queryClearButton = () =>
    screen.queryByRole("button", { name: I18N.CLEAR_FILTERS });

const search = (query: string) => {
    fireEvent.change(getSearchInput(), { target: { value: query } });
    fireEvent.click(screen.getByRole("button", { name: I18N.SEARCH_BUTTON }));
};

// jsdom cannot render to canvas, so colour contrast is covered by the Playwright a11y spec instead
const runAxe = (container: HTMLElement) =>
    axe.run(container, { rules: { "color-contrast": { enabled: false } } });

const waitForRows = (count: number) =>
    waitFor(() => {
        expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
        expect(screen.getAllByRole("row")).toHaveLength(count + 1);
    });

beforeAll(() => server.listen());
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

describe("PaymentsPage filters", () => {
    test("only shows Clear Filters while a filter is applied", async () => {
        renderPage();
        await waitForRows(5);
        expect(queryClearButton()).not.toBeInTheDocument();

        fireEvent.change(getSearchInput(), { target: { value: "pay_134_1" } });
        expect(queryClearButton()).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: I18N.SEARCH_BUTTON }));
        await screen.findByText("pay_134_1");
        expect(queryClearButton()).toBeInTheDocument();

        fireEvent.click(queryClearButton()!);
        expect(getSearchInput()).toHaveValue("");
        expect(getCurrencySelect()).toHaveValue("");
        expect(queryClearButton()).not.toBeInTheDocument();
        await waitForRows(5);
    });

    test("applies the currency filter as soon as it changes", async () => {
        renderPage();

        fireEvent.change(getCurrencySelect(), { target: { value: "GBP" } });

        await waitFor(() => expect(window.location.search).toBe("?currency=GBP"));
        expect(getCurrencySelect()).toHaveValue("GBP");
    });

    test("writes the trimmed filters to the URL", async () => {
        renderPage();

        search("  pay_134  ");
        fireEvent.change(getCurrencySelect(), { target: { value: "USD" } });

        await waitFor(() =>
            expect(window.location.search).toBe("?search=pay_134&currency=USD"),
        );
        expect(getSearchInput()).toHaveValue("pay_134");
        expect(getCurrencySelect()).toHaveValue("USD");
    });

    test("initialises the filters from the URL and ignores unknown currencies", async () => {
        window.history.replaceState(null, "", "/?search=pay_134_2&currency=XYZ");
        renderPage();

        expect(getSearchInput()).toHaveValue("pay_134_2");
        expect(getCurrencySelect()).toHaveValue("");
        await screen.findByText("pay_134_2");
        await waitForRows(1);
    });

    test("restores the previous filters when navigating back", async () => {
        renderPage();

        search("pay_134");
        fireEvent.change(getCurrencySelect(), { target: { value: "EUR" } });
        await waitFor(() =>
            expect(window.location.search).toBe("?search=pay_134&currency=EUR"),
        );
        search("pay_205");
        fireEvent.change(getCurrencySelect(), { target: { value: "GBP" } });
        await waitFor(() =>
            expect(window.location.search).toBe("?search=pay_205&currency=GBP"),
        );

        window.history.go(-2);

        await waitFor(() =>
            expect(window.location.search).toBe("?search=pay_134&currency=EUR"),
        );
        expect(getSearchInput()).toHaveValue("pay_134");
        expect(getCurrencySelect()).toHaveValue("EUR");
    });
});

describe("PaymentsPage accessibility", () => {
    test("has no detectable accessibility violations when loaded", async () => {
        const { container } = renderPage();
        await waitForRows(5);

        expect((await runAxe(container)).violations).toEqual([]);
    });

    test("has no violations in the error and empty states", async () => {
        const { container } = renderPage();
        search("pay_404");
        await screen.findByRole("alert");
        expect((await runAxe(container)).violations).toEqual([]);

        server.use(
            http.get(`*${API_URL}`, () =>
                HttpResponse.json({ payments: [], total: 0, page: 1, pageSize: 5 }),
            ),
        );
        fireEvent.click(queryClearButton()!);
        await screen.findByText(I18N.NO_PAYMENTS_FOUND);
        expect((await runAxe(container)).violations).toEqual([]);
    });
});

describe("PaymentsPage errors", () => {
    test("does not offer a retry for a missing payment", async () => {
        renderPage();
        search("pay_404");

        expect(await screen.findByRole("alert")).toHaveTextContent(I18N.PAYMENT_NOT_FOUND);
        expect(screen.queryByRole("button", { name: I18N.TRY_AGAIN })).not.toBeInTheDocument();
    });

    test("recovers from a server error when retrying", async () => {
        server.use(
            http.get(`*${API_URL}`, () => new HttpResponse(null, { status: 500 }), {
                once: true,
            }),
        );
        renderPage();

        expect(await screen.findByRole("alert")).toHaveTextContent(I18N.INTERNAL_SERVER_ERROR);
        fireEvent.click(screen.getByRole("button", { name: I18N.TRY_AGAIN }));

        await waitForRows(5);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("shows feedback on the retry button while the retry is in flight", async () => {
        server.use(
            http.get(`*${API_URL}`, () => new HttpResponse(null, { status: 500 }), {
                once: true,
            }),
        );
        renderPage();

        expect(await screen.findByRole("alert")).toHaveTextContent(I18N.INTERNAL_SERVER_ERROR);

        let releaseRetry!: () => void;
        const gate = new Promise<void>((resolve) => {
            releaseRetry = () => resolve();
        });
        server.use(
            http.get(`*${API_URL}`, async () => {
                await gate;
                return HttpResponse.json({ payments: [], total: 0, page: 1, pageSize: 10 });
            }),
        );

        fireEvent.click(screen.getByRole("button", { name: I18N.TRY_AGAIN }));

        const retryingButton = await screen.findByRole("button", { name: I18N.RETRYING });
        expect(retryingButton).toHaveAttribute("aria-disabled", "true");
        expect(screen.getByRole("alert")).toHaveTextContent(I18N.INTERNAL_SERVER_ERROR);
        expect(screen.getAllByRole("row")).toHaveLength(2);

        releaseRetry();
        expect(await screen.findByText(I18N.NO_PAYMENTS_FOUND)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: I18N.RETRYING })).not.toBeInTheDocument();
    });

    test("treats a malformed response as a generic error", async () => {
        server.use(
            http.get(`*${API_URL}`, () => HttpResponse.json({ payments: "nope" })),
        );
        renderPage();

        expect(await screen.findByRole("alert")).toHaveTextContent(I18N.SOMETHING_WENT_WRONG);
    });
});
