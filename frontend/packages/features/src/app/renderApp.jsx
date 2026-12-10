import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { createAppContext } from '@sa/core';

import AppRoot from './AppRoot';

export const renderApp = (scope, routes) => {
    createRoot(document.getElementById('root')).render(
        <StrictMode>
            <AppRoot context={createAppContext(scope)}>
                <RouterProvider router={createBrowserRouter(routes)} />
            </AppRoot>
        </StrictMode>
    );
};
