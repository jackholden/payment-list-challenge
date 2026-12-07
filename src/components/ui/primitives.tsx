import type { ComponentPropsWithoutRef } from "react";
import styles from "./primitives.module.css";

const cx = (...classNames: Array<string | undefined>) =>
    classNames.filter(Boolean).join(" ");

type DivProps = ComponentPropsWithoutRef<"div">;
type HeadingProps = ComponentPropsWithoutRef<"h1">;

export const Container = ({ className, ...props }: DivProps) => (
    <div className={cx(styles.container, className)} {...props} />
);

export const Title = ({ className, ...props }: HeadingProps) => (
    <h1 className={cx(styles.title, className)} {...props} />
);
