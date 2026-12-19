import { axiosInstance } from '../../../services/api/axiosInstance'
import { API_ENDPOINTS } from '../../../services/api/apiEndpoints'

export async function fetchContacts(signal) {
  const { data } = await axiosInstance.get(API_ENDPOINTS.contacts, { signal })

  if (!Array.isArray(data?.contacts)) {
    throw new Error('The contacts response did not contain a contacts list.')
  }

  return data.contacts
}
