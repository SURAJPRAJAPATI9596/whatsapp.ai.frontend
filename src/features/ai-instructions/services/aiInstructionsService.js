import { axiosInstance } from '../../../services/api/axiosInstance'
import { API_ENDPOINTS } from '../../../services/api/apiEndpoints'

const getInstructionsFromResponse = (data, allowEmpty = false) => {
  if (data?.success !== true) {
    throw new Error(data?.message || 'The instructions response was invalid.')
  }

  if (allowEmpty && data.instructions === null) {
    return null
  }

  if (!data.instructions || typeof data.instructions !== 'object') {
    throw new Error('The response did not contain an instructions profile.')
  }

  return data.instructions
}

export async function fetchAiInstructions(signal) {
  const { data } = await axiosInstance.get(API_ENDPOINTS.aiInstructions, {
    signal,
  })

  return getInstructionsFromResponse(data, true)
}

export async function createAiInstructions(profile) {
  const { data } = await axiosInstance.post(
    API_ENDPOINTS.aiInstructions,
    profile,
  )

  return getInstructionsFromResponse(data)
}

export async function updateAiInstructions(profile) {
  const { data } = await axiosInstance.put(
    API_ENDPOINTS.aiInstructions,
    profile,
  )

  return getInstructionsFromResponse(data)
}

export async function saveAiInstructions(profile, { create = false } = {}) {
  return create
    ? createAiInstructions(profile)
    : updateAiInstructions(profile)
}

export async function generateAiPreview({ profile, sampleMessage }) {
  const { data } = await axiosInstance.post(API_ENDPOINTS.chatPreview, {
    profile,
    sampleMessage,
  })

  if (
    data?.success !== true ||
    typeof data.reply !== 'string' ||
    !data.reply.trim()
  ) {
    throw new Error(data?.message || 'The preview response was invalid.')
  }

  return data.reply.trim()
}

export async function deleteAiInstructions() {
  const { data } = await axiosInstance.delete(API_ENDPOINTS.aiInstructions)

  if (data?.success !== true) {
    throw new Error(data?.message || 'Unable to delete the instructions profile.')
  }
}
