import { GET_CHAT_URL } from "../src/utils/constants"

export const getChatUrl  = (orderId) => {
    return `${GET_CHAT_URL}${orderId}/chat.json`
  }

  export const roundNumber = (number, decimalPlaces = 2) => {
    return !number ? "N/A" : Number(number ?? 0)?.toFixed(decimalPlaces)
  }