import type { SubmitEvent } from "react";
import type { SearchFilters } from "../../hooks/useSearchFilters";
import { useId, useState } from "react";
import { CURRENCIES, isCurrency } from "../../constants";
import { I18N } from "../../constants/i18n";
import { Button } from "../ui/Button/Button";
import selectStyles from "../ui/select.module.css";
import styles from "./SearchBar.module.css";


type SearchBarProps = {
    filters: SearchFilters;
    onSearch: (filters: SearchFilters) => void;
};

export const SearchBar = ({ filters, onSearch }: SearchBarProps) => {
    const inputId = useId();
    const [query, setQuery] = useState(filters.query);
    const [appliedQuery, setAppliedQuery] = useState(filters.query);
    const hasActiveFilters = Boolean(filters.query || filters.currency);

    if (filters.query !== appliedQuery) {
        setAppliedQuery(filters.query);
        setQuery(filters.query);
    }

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSearch({ ...filters, query });
    };

    const handleCurrencyChange = (value: string) => {
        onSearch({ query, currency: isCurrency(value) ? value : "" });
    };

    return (
        <search>
            <form className={styles.bar} onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor={inputId}>
                    {I18N.SEARCH_LABEL}
                </label>

                <input
                    id={inputId}
                    className={styles.input}
                    type="search"
                    placeholder={I18N.SEARCH_PLACEHOLDER}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />

                <select
                    name="currency"
                    className={`${selectStyles.select} ${styles.currencySelect}`}
                    aria-label={I18N.CURRENCY_FILTER_LABEL}
                    value={filters.currency}
                    onChange={(event) => handleCurrencyChange(event.target.value)}
                >
                    <option value="">{I18N.CURRENCIES_OPTION}</option>
                    {CURRENCIES.map((code) => (
                        <option key={code} value={code}>
                            {code}
                        </option>
                    ))}
                </select>

                <Button type="submit" aria-label={I18N.SEARCH_BUTTON}>
                    <svg
                        className={styles.icon}
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 640 640"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path
                            fill="currentColor"
                            d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"
                        />
                    </svg>
                </Button>

                {hasActiveFilters && (
                    <Button
                        variant="secondary"
                        onClick={() => onSearch({ query: "", currency: "" })}
                    >
                        {I18N.CLEAR_FILTERS}
                    </Button>
                )}
            </form>
        </search>
    );
};
