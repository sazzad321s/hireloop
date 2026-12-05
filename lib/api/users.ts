import { API_BASE_URL } from "./config"

export const getUserPremiumById = async(userId: string) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/premium`)
    return response.json()
}