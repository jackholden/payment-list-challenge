import styles from "./Skeleton.module.css";

type SkeletonProps = {
    width?: string;
};

export const Skeleton = ({ width }: SkeletonProps) => (
    <div
        className={styles.skeleton}
        style={width ? { inlineSize: width } : undefined}
        aria-hidden="true"
    />
);
