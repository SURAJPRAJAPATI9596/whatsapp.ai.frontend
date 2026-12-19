import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LoadingState } from '../components/common/LoadingState'
import {
  AiInstructionsPage,
  ContactsPage,
  DashboardPage,
  InboxPage,
  LoginPage,
  SettingsPage,
} from './routePages'

const loadPage = (Page, label) => (
  <Suspense fallback={<LoadingState label={label} />}>
    <Page />
  </Suspense>
)

export const router = createBrowserRouter([
  { path: '/login', element: loadPage(LoginPage, 'Loading login…') },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: loadPage(DashboardPage, 'Loading dashboard…') },
      { path: 'inbox', element: loadPage(InboxPage, 'Loading chats…') },
      { path: 'contacts', element: loadPage(ContactsPage, 'Loading contacts…') },
      { path: 'ai-instructions', element: loadPage(AiInstructionsPage, 'Loading instructions…') },
      { path: 'settings', element: loadPage(SettingsPage, 'Loading settings…') },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
])
