import { redirect, type RouteObject } from 'react-router';
import { ErrorPage } from './pages/error/ErrorPage';
import { switchAction } from './pages/flags/flags.route';
import { FlagsPage } from './pages/flags/FlagsPage';
import { guestLoader, loginAction } from './pages/login/login.route';
import { LoginPage } from './pages/login/LoginPage';
import { logoutAction } from './pages/logout.route';
import { registerAction } from './pages/register/register.route';
import { RegisterPage } from './pages/register/RegisterPage';
import {
  WORKSPACE_ROUTE,
  workspaceLoader,
} from './pages/workspace/workspace.route';
import { WorkspaceLayout } from './pages/workspace/WorkspaceLayout';
import { CreateWorkspacePage } from './pages/workspaces/CreateWorkspacePage';
import {
  choiceLoader,
  createAction,
  enterAction,
  homeLoader,
  userLoader,
} from './pages/workspaces/workspaces.route';
import { WorkspacesPage } from './pages/workspaces/WorkspacesPage';

const toHome = () => redirect('/');

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      { path: '/', loader: homeLoader, element: null },
      {
        path: '/login',
        loader: guestLoader,
        action: loginAction,
        element: <LoginPage />,
      },
      {
        path: '/register',
        loader: guestLoader,
        action: registerAction,
        element: <RegisterPage />,
      },
      { path: '/logout', loader: toHome, action: logoutAction, element: null },
      {
        path: '/workspaces',
        loader: choiceLoader,
        action: enterAction,
        element: <WorkspacesPage />,
      },
      {
        path: '/workspaces/new',
        loader: userLoader,
        action: createAction,
        element: <CreateWorkspacePage />,
      },
      {
        id: WORKSPACE_ROUTE,
        path: '/workspaces/:workspaceId',
        loader: workspaceLoader,
        element: <WorkspaceLayout />,
        children: [
          { index: true, action: switchAction, element: <FlagsPage /> },
        ],
      },
      { path: '*', loader: toHome, element: null },
    ],
  },
];
