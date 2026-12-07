import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navigation } from "./components/Navigation/Navigation";
import { PaymentsPage } from "./components/PaymentsPage";
import styles from "./App.module.css";

// This is required for tests to pass if ReactQuery is used
// you don't have to use this library in your solution.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // disable retries is required for tests to pass if ReactQuery is used
            retry: false,
        },
    },
});

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <div className={styles.shell}>
                <Navigation />
                <main className={styles.main}>
                    <PaymentsPage />
                </main>
            </div>
        </QueryClientProvider>
    );
}

export default App;
