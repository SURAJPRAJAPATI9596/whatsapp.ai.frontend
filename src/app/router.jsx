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
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: loadPage(DashboardPage, 'Loading dashboard…') },
      { path: 'inbox', element: loadPage(InboxPage, 'Loading chats…') },
      { path: 'contacts', element: loadPage(ContactsPage, 'Loading contacts…') },
      { path: 'ai-instructions', element: loadAiInstructionsPage() },
      { path: 'settings', element: loadPage(SettingsPage, 'Loading settings…') },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
])
