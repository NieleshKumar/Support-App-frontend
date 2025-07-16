import { GET_CHAT_URL } from "../src/utils/constants"

export const getChatUrl  = (orderId) => {
    return `${GET_CHAT_URL}${orderId}/chat.json`
  }