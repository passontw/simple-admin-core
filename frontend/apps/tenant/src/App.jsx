import { createBrowserRouter, RouterProvider } from 'react-router';
import { AppRoot } from '@sa/features';

import { routes } from './routes';

const router = createBrowserRouter(routes);

const App = ({ store, persistor }) => (
    <AppRoot store={store} persistor={persistor}>
        <RouterProvider router={router} />
    </AppRoot>
);

export default App;
