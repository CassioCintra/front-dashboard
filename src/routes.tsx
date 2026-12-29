import { redirect, type RouteObject } from 'react-router';
import {
  APPLICATIONS_ROUTE,
  applicationsLoader,
  createApplicationAction,
  renewSecretAction,
  revokeApplicationAction,
} from './pages/applications/applications.route';
import { ApplicationsPage } from './pages/applications/ApplicationsPage';
import { CreateApplicationDrawer } from './pages/applications/CreateApplicationDrawer';
import { RenewSecretDrawer } from './pages/applications/RenewSecretDrawer';
import { RevokeApplicationDrawer } from './pages/applications/RevokeApplicationDrawer';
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
import {
  receivedInviteAction,
  receivedInviteLoader,
} from './pages/invite/invite.route';
import { InvitePage } from './pages/invite/InvitePage';
import { guestLoader, loginAction } from './pages/login/login.route';
import { LoginPage } from './pages/login/LoginPage';
import { logoutAction } from './pages/logout.route';
import { InviteDrawer } from './pages/members/InviteDrawer';
import {
  inviteAction,
  MEMBERS_ROUTE,
  membersLoader,
  removeMemberAction,
  resendAction,
  revokeAction,
  roleAction,
} from './pages/members/members.route';
import { MembersPage } from './pages/members/MembersPage';
import { membersPath } from './pages/members/paths';
import { RemoveMemberDrawer } from './pages/members/RemoveMemberDrawer';
import {
  registerAction,
  registerLoader,
} from './pages/register/register.route';
import { RegisterPage } from './pages/register/RegisterPage';
import { SettingsLayout } from './pages/settings/SettingsLayout';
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
        loader: registerLoader,
        action: registerAction,
        element: <RegisterPage />,
      },
      { path: '/logout', loader: toHome, action: logoutAction, element: null },
      {
        path: '/invites',
        loader: receivedInviteLoader,
        action: receivedInviteAction,
        element: <InvitePage />,
      },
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
          {
            path: 'settings',
            element: <SettingsLayout />,
            children: [
              {
                index: true,
                loader: ({ params }) =>
                  redirect(membersPath(params.workspaceId!)),
                element: null,
              },
              {
                id: MEMBERS_ROUTE,
                path: 'members',
                loader: membersLoader,
                element: <MembersPage />,
                children: [
                  { index: true, element: null },
                  {
                    path: 'invite',
                    action: inviteAction,
                    element: <InviteDrawer />,
                  },
                  {
                    path: ':userId/remove',
                    action: removeMemberAction,
                    element: <RemoveMemberDrawer />,
                  },
                ],
              },
              {
                id: APPLICATIONS_ROUTE,
                path: 'applications',
                loader: applicationsLoader,
                element: <ApplicationsPage />,
                children: [
                  { index: true, element: null },
                  {
                    path: 'new',
                    action: createApplicationAction,
                    element: <CreateApplicationDrawer />,
                  },
                  {
                    path: ':applicationId/renew',
                    action: renewSecretAction,
                    element: <RenewSecretDrawer />,
                  },
                  {
                    path: ':applicationId/revoke',
                    action: revokeApplicationAction,
                    element: <RevokeApplicationDrawer />,
                  },
                ],
              },
            ],
          },
          {
            path: 'settings/members/:userId/role',
            loader: toHome,
            action: roleAction,
            element: null,
          },
          {
            path: 'settings/invites/:inviteId/resend',
            loader: toHome,
            action: resendAction,
            element: null,
          },
          {
            path: 'settings/invites/:inviteId/revoke',
            loader: toHome,
            action: revokeAction,
            element: null,
          },
        ],
      },
      { path: '*', loader: toHome, element: null },
    ],
  },
];
