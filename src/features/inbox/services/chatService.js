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
