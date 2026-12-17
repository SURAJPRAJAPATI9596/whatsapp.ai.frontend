import {
  Bot,
  ContactRound,
  LayoutDashboard,
  MessageSquareText,
  MessagesSquare,
  Settings,
} from "lucide-react";

export const NAVIGATION_ITEMS = [
  { label: "Home", path: "/dashboard", icon: LayoutDashboard },
  { label: "Inbox", path: "/inbox", icon: MessagesSquare },
  { label: "Contacts", path: "/contacts", icon: ContactRound },
  { label: "AI Instructions", path: "/ai-instructions", icon: Bot },
  { label: "Message Studio", path: "/message-studio", icon: MessageSquareText },
  { label: "Settings", path: "/settings", icon: Settings },
];
