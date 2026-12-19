import { axiosInstance } from '../../../services/api/axiosInstance'
import { API_ENDPOINTS } from '../../../services/api/apiEndpoints'

export async function fetchChats(signal) {
  const { data } = await axiosInstance.get(API_ENDPOINTS.chats, { signal })

  if (!Array.isArray(data?.chats)) {
    throw new Error('The chats response did not contain a chats list.')
  }

  return data.chats
}

export async function fetchChatMessages(chatId, signal) {
  const { data } = await axiosInstance.get(API_ENDPOINTS.chatMessages(chatId), {
    signal,
  })

  if (!Array.isArray(data?.messages)) {
    throw new Error('The messages response did not contain a messages list.')
  }

  return data.messages
}

export async function updateChatAiMode(chatId, mode) {
  const { data } = await axiosInstance.patch(API_ENDPOINTS.chatAiMode(chatId), {
    mode,
  })

  if (typeof data?.mode !== 'string') {
    throw new Error('The AI mode response was invalid.')
  }

  return data
}

export async function sendChatMessage(chatId, body) {
  const { data } = await axiosInstance.post(
    API_ENDPOINTS.chatSendMessage(chatId),
    { body },
  )

  if (!data?.message || typeof data.message.body !== 'string') {
    throw new Error('The message response was invalid.')
  }

  return data.message
}

export async function requestReplySuggestion(chatId) {
  const { data } = await axiosInstance.post(API_ENDPOINTS.chatSuggestion(chatId))

  if (typeof data?.suggestion !== 'string' || !data.suggestion.trim()) {
    throw new Error('The suggestion response was invalid.')
  }

  return data.suggestion
}
