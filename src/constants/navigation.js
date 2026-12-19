import {
  Bot,
  ContactRound,
  LayoutDashboard,
  MessagesSquare,
  Settings,
} from "lucide-react";

export const NAVIGATION_ITEMS = [
  { label: "Home", path: "/dashboard", icon: LayoutDashboard },
  { label: "Chats", path: "/inbox", icon: MessagesSquare },
  { label: "Contacts", path: "/contacts", icon: ContactRound },
  { label: "AI Personalization", path: "/ai-instructions", icon: Bot },
  { label: "Settings", path: "/settings", icon: Settings },
];
