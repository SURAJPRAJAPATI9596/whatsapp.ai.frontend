import { lazy } from 'react'

export const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
)
export const RegisterPage = lazy(() =>
  import('../features/auth/pages/RegisterPage').then((module) => ({
    default: module.RegisterPage,
  })),
)
export const WhatsappConnectPage = lazy(() =>
  import('../features/auth/pages/WhatsappConnectPage').then((module) => ({
    default: module.WhatsappConnectPage,
  })),
)
export const AiInstructionsPage = lazy(() =>
  import('../features/ai-instructions/pages/AiInstructionsPage').then((module) => ({
    default: module.AiInstructionsPage,
  })),
)
export const ContactsPage = lazy(() =>
  import('../features/contacts/pages/ContactsPage').then((module) => ({
    default: module.ContactsPage,
  })),
)
export const DashboardPage = lazy(() =>
  import('../features/dashboard/pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
)
export const InboxPage = lazy(() =>
  import('../features/inbox/pages/InboxPage').then((module) => ({
    default: module.InboxPage,
  })),
)
export const SettingsPage = lazy(() =>
  import('../features/settings/pages/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
)
