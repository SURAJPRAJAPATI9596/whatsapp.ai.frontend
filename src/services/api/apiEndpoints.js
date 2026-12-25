export const API_ENDPOINTS = Object.freeze({
  authLogin: "/auth/login",
  authRegister: "/auth/register",
  authMe: "/auth/me",
  authLogout: "/auth/logout",
  reviews: "/reviews",
  review: (reviewId) => `/reviews/${encodeURIComponent(reviewId)}`,
  whatsappStatus: "/whatsapp/status",
  whatsappConnect: "/whatsapp/connect",
  whatsappLogout: "/whatsapp/logout",
  contacts: "/contacts",
  chats: "/chats",
  chatAiMode: (chatId) => `/chats/${encodeURIComponent(chatId)}/ai-mode`,
  chatPreview: "/chats/preview",
  chatMessages: (chatId) =>
    `/chats/${encodeURIComponent(chatId)}/messages?limit=50`,
  chatSendMessage: (chatId) => `/chats/${encodeURIComponent(chatId)}/messages`,
  chatSuggestion: (chatId) =>
    `/chats/${encodeURIComponent(chatId)}/suggestions`,
  aiInstructions: "/instructions",
});
