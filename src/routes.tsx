import { redirect, type RouteObject } from 'react-router';
import { ErrorPage } from './pages/error/ErrorPage';
import { loginAction, loginLoader } from './pages/login/login.route';
import { LoginPage } from './pages/login/LoginPage';
import { logoutAction, welcomeLoader } from './pages/welcome/welcome.route';
import { WelcomePage } from './pages/welcome/WelcomePage';

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      {
        path: '/',
        loader: welcomeLoader,
        action: logoutAction,
        element: <WelcomePage />,
      },
      {
        path: '/login',
        loader: loginLoader,
        action: loginAction,
        element: <LoginPage />,
      },
      { path: '*', loader: () => redirect('/'), element: null },
    ],
  },
];
