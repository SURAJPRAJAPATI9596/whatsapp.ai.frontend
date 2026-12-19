export const API_ENDPOINTS = Object.freeze({
  whatsappStatus: '/v1/whatsapp/status',
  whatsappConnect: '/v1/whatsapp/connect',
  contacts: '/v1/contacts',
  chats: '/v1/chats',
  chatAiMode: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/ai-mode`,
  chatMessages: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/messages?limit=50`,
  chatSendMessage: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/messages`,
  chatSuggestion: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/suggestions`,
  aiInstructions: '/v1/instructions',
})
