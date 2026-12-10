import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { configureStore } from '@sa/core';

import App from './App';

const { store, persistor } = configureStore('platform');

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App store={store} persistor={persistor} />
    </StrictMode>
);
