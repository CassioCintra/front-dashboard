import { redirect, type RouteObject } from 'react-router';
import { ErrorPage } from './pages/error/ErrorPage';
import { CreateFlagDrawer } from './pages/flags/CreateFlagDrawer';
import { DeleteFlagDrawer } from './pages/flags/DeleteFlagDrawer';
import { EditFlagDrawer } from './pages/flags/EditFlagDrawer';
import { FlagDetailsDrawer } from './pages/flags/FlagDetailsDrawer';
import {
  createFlagAction,
  deleteFlagAction,
  editFlagAction,
  switchAction,
} from './pages/flags/flags.route';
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
          {
            element: <FlagsPage />,
            children: [
              { index: true, element: null },
              {
                path: 'flags/new',
                action: createFlagAction,
                element: <CreateFlagDrawer />,
              },
              {
                path: 'flags/by-name/:flagName',
                element: <FlagDetailsDrawer />,
              },
              {
                path: 'flags/by-name/:flagName/edit',
                action: editFlagAction,
                element: <EditFlagDrawer />,
              },
              {
                path: 'flags/by-name/:flagName/delete',
                action: deleteFlagAction,
                element: <DeleteFlagDrawer />,
              },
            ],
          },
          {
            path: 'flags/by-name/:flagName/environments/:environment',
            loader: toHome,
            action: switchAction,
            element: null,
          },
        ],
      },
      { path: '*', loader: toHome, element: null },
    ],
  },
];
