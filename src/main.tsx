import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// if (import.meta.env.DEV) {
//   void import('react-scan').then(({ scan }) => scan());
// }

async function enableMocking() {
    if (!import.meta.env.DEV) {
        return;
    }

    try {
        const { worker } = await import('./mocks/browser');
        await worker.start();
        console.log('Mock Service Worker started');
    } catch (error) {
        console.error('Failed to start Mock Service Worker:', error);
    }
}

enableMocking().then(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
});
