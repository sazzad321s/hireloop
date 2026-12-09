import { API_BASE_URL } from "./config"

/** Client-safe premium lookup used by the public job details view. */
export const getUserPremiumById = async (userId: string) => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/premium`)
  return response.json()
}
