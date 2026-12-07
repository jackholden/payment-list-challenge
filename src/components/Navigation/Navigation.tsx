import { I18N } from "../../constants/i18n";
import styles from "./Navigation.module.css";

export const Navigation = () => {
    return (
        <header className={styles.header}>
            <div className={styles.headerWrapper}>
                <a href="/" className={styles.logoLink}>
                    <img src="/logo.svg" alt={I18N.APP_TITLE} className={styles.logo} width={150} height={40} />
                </a>
            </div>

            <nav className={styles.primaryNav} aria-label={I18N.PRIMARY_NAVIGATION_LABEL}>
                <a href="/payments" className={styles.navLink} aria-current="page">
                    {I18N.PAYMENTS_TAB_TITLE}
                </a>
            </nav>
        </header>
    );
};
