import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { AiInstructionsPage } from '../features/ai-instructions/pages/AiInstructionsPage'
import { ContactsPage } from '../features/contacts/pages/ContactsPage'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage'
import { InboxPage } from '../features/inbox/pages/InboxPage'
import { MessageStudioPage } from '../features/message-studio/pages/MessageStudioPage'
import { SettingsPage } from '../features/settings/pages/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'inbox', element: <InboxPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'ai-instructions', element: <AiInstructionsPage /> },
      { path: 'message-studio', element: <MessageStudioPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])
