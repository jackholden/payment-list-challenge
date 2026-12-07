import type { Key, ReactNode } from "react";
import { Skeleton } from "../Skeleton/Skeleton";
import styles from "./Table.module.css";

export type Column<T> = {
    id: string;
    header: ReactNode;
    cell: (row: T) => ReactNode;
    skeletonWidth?: string;
};

type TableProps<T> = {
    columns: readonly Column<T>[];
    data: readonly T[];
    getRowKey: (row: T) => Key;
    isLoading?: boolean;
    isRefreshing?: boolean;
    loadingRowCount?: number;
    emptyMessage?: ReactNode;
    stateContent?: ReactNode;
};

export const Table = <T,>({
    columns,
    data,
    getRowKey,
    isLoading = false,
    isRefreshing = false,
    loadingRowCount = 5,
    emptyMessage,
    stateContent,
}: TableProps<T>) => (
    <div className={styles.scroll}>
        <table
            className={styles.table}
            aria-busy={isLoading || isRefreshing || undefined}
            data-refreshing={isRefreshing || undefined}
        >
            <thead>
                <tr>
                    {columns.map((column) => (
                        <th key={column.id} scope="col" className={styles.headerCell}>
                            {column.header}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {isLoading ? (
                    Array.from({ length: loadingRowCount }).map((_, rowIndex) => (
                        <tr key={rowIndex} className={styles.bodyRow}>
                            {columns.map((column) => (
                                <td key={column.id} className={styles.cell}>
                                    <Skeleton width={column.skeletonWidth} />
                                </td>
                            ))}
                        </tr>
                    ))
                ) : stateContent ? (
                    <tr>
                        <td className={styles.stateCell} colSpan={columns.length}>
                            {stateContent}
                        </td>
                    </tr>
                ) : data.length > 0 ? (
                    data.map((row) => (
                        <tr key={getRowKey(row)} className={styles.bodyRow}>
                            {columns.map((column) => (
                                <td key={column.id} className={styles.cell}>
                                    {column.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td className={styles.emptyCell} colSpan={columns.length}>
                            {emptyMessage}
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    </div>
);
