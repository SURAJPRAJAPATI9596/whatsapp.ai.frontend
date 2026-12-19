export const API_ENDPOINTS = Object.freeze({
  whatsappStatus: '/v1/whatsapp/status',
  whatsappConnect: '/v1/whatsapp/connect',
  contacts: '/v1/contacts',
  chats: '/v1/chats',
  chatMessages: (chatId) =>
    `/v1/chats/${encodeURIComponent(chatId)}/messages?limit=50`,
})
