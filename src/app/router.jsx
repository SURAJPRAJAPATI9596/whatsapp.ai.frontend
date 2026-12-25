import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LoadingState } from '../components/common/LoadingState'
import { RequireAuth } from '../features/auth/components/RequireAuth'
import {
  AiInstructionsPage,
  ContactsPage,
  DashboardPage,
  InboxPage,
  LoginPage,
  RegisterPage,
  SettingsPage,
  WhatsappConnectPage,
} from './routePages'
import {
  fetchAiInstructions,
  generateAiPreview,
  saveAiInstructions,
} from '../features/ai-instructions/services/aiInstructionsService'

const loadPage = (Page, label) => (
  <Suspense fallback={<LoadingState label={label} />}>
    <Page />
  </Suspense>
)

const loadAiInstructionsPage = () => (
  <Suspense fallback={<LoadingState label="Loading instructions…" />}>
    <AiInstructionsPage
      onGeneratePreview={generateAiPreview}
      onLoadProfile={fetchAiInstructions}
      onSaveProfile={saveAiInstructions}
    />
  </Suspense>
)

export const router = createBrowserRouter([
  { path: '/login', element: loadPage(LoginPage, 'Loading login…') },
  { path: '/register', element: loadPage(RegisterPage, 'Loading registration…') },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: loadPage(DashboardPage, 'Loading home…') },
      { path: 'dashboard', element: <RequireAuth>{loadPage(DashboardPage, 'Loading dashboard…')}</RequireAuth> },
      { path: 'inbox', element: <RequireAuth>{loadPage(InboxPage, 'Loading chats…')}</RequireAuth> },
      { path: 'contacts', element: <RequireAuth>{loadPage(ContactsPage, 'Loading contacts…')}</RequireAuth> },
      { path: 'ai-instructions', element: <RequireAuth>{loadAiInstructionsPage()}</RequireAuth> },
      { path: 'settings', element: <RequireAuth>{loadPage(SettingsPage, 'Loading settings…')}</RequireAuth> },
      { path: 'whatsapp/connect', element: <RequireAuth>{loadPage(WhatsappConnectPage, 'Loading WhatsApp…')}</RequireAuth> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])