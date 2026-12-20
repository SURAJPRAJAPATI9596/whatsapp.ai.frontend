export const API_ENDPOINTS = Object.freeze({
  whatsappStatus: '/v1/whatsapp/status',
  whatsappConnect: '/v1/whatsapp/connect',
  whatsappLogout: '/v1/whatsapp/logout',
  contacts: '/v1/contacts',
  chats: '/v1/chats',
  chatAiMode: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/ai-mode`,
  chatPreview: '/v1/chats/preview',
  chatMessages: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/messages?limit=50`,
  chatSendMessage: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/messages`,
  chatSuggestion: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/suggestions`,
  aiInstructions: '/v1/instructions',
})
