export const sampleThreads = [
  {
    _id: '1',
    name: 'General Chat',
    latestMessage: {
      text: 'Welcome to the general chat!',
    },
  },
  {
    _id: '2',
    name: 'Project Updates',
    latestMessage: {
      text: 'The latest project report is uploaded.',
    },
  },
  {
    _id: '3',
    name: 'Random',
    latestMessage: {
      text: 'Anyone up for coffee?',
    },
  },
  {
    _id: '4',
    name: 'Team Meeting',
    latestMessage: {
      text: 'Meeting rescheduled to 3 PM tomorrow.',
    },
  },
  {
    _id: '5',
    name: 'DevOps Discussion',
    latestMessage: {
      text: 'Let’s discuss CI/CD pipelines.',
    },
  },
  {
    _id: '6',
    name: 'Design Team',
    latestMessage: {
      text: 'New designs have been shared in the drive.',
    },
  },
  {
    _id: '7',
    name: 'Marketing Strategies',
    latestMessage: {
      text: 'Brainstorming session tomorrow at noon.',
    },
  },
  {
    _id: '8',
    name: 'HR Announcements',
    latestMessage: {
      text: 'Office will be closed next Friday.',
    },
  },
];


export const EFFECTS = {
  shadow: {
    backgroundColor: 'white',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.36,
    shadowRadius: 10,

    elevation: 8,

  }
}

// export const BASE_URL = "http://65.0.71.199/"
// export const BASE_URL = "http://10.0.2.2:3000/"
export const BASE_URL = "https://www.fudeaze.com/"
export const WORKER_URL = "https://updatemenu.p-vams-kiran.workers.dev/"
export const GET_CHAT_URL = "https://pub-5cde4534d2f7408caf448dff3ea19539.r2.dev/"
export const ORDER_CHAT_URL = "https://order-management.p-vams-kiran.workers.dev/"

export const availableLanguages = [
  { label: 'English', value: 'english' },
  { label: 'Hindi', value: 'hindi' },
  { label: 'Telugu', value: 'telugu' },
  { label: 'Tamil', value: 'tamil' },
  { label: 'Malayalam', value: 'malayalam' },
  { label: 'Kannada', value: 'kannada' },
  { label: 'Punjabi', value: 'punjabi' },
  { label: 'Bengali', value: 'bengali' },
  { label: 'Marathi', value: 'marathi' },
  { label: 'Gujarati', value: 'gujarati' },
  { label: 'Urdu', value: 'urdu' },
  
];

export const languageMapping = {
  english: 'English',
  hindi: 'Hindi',
  telugu: 'Telugu',
  tamil: 'Tamil',
  malayalam: 'Malayalam',
  kannada: 'Kannada',
  punjabi: 'Punjabi',
  bengali: 'Bengali', 
  marathi: 'Marathi',
  gujarati: 'Gujarati',
  urdu: 'Urdu',
}

export const rupeeSymbol = "₹"


export const rejectReasons = [
  "Kitchen Busy",
  "Item unavailable",
  "App issue",
  "Customer requested cancellation",
  "Safety issue",
  "Incorrect order",
  "Other"
]

export const refundOptions = [
  "Full(Food and delivey charges)",
  "Only food charges",
  "Enter manually"
]

export const RUSH_HOUR = "rushHour"
export const RESTAURANT_REVIEW = "restaurantReview"
export const RIDER_REVIEW = "riderReview"
export const ORDER_STATUS = "orderStatus"
export const ORDER_DELAY = "orderDelay"
export const ORDER_CHAT = 'orderChat'
export const NO_RIDER = 'noRider'
export const CHAT_NEEDED = 'chatNeeded'
export const ORDER_ACCEPTANCE = 'orderAcceptance'


export const getChatUrl  = (orderId) => {
  return `${GET_CHAT_URL}${orderId}/chat.json`
}

export const reportIssues = [
  {label: "Issue with customer", value: 'customerIssue'},
  {label: "Issue with Rider", value: 'riderIssue'},
  {label: "App related", value: 'appRelated'},
  {label: "Payment", value: "payments"},
  {label : "Account", value: "account"}
]

export const REPORT_IMAGE_COUNT = 6
export const MIN_WITHDRAW_AMOUNT = 1000

export const notificationRoutes = {
  [RUSH_HOUR] : 'RushhourRestaurant',
  [RESTAURANT_REVIEW] : 'RestaurantReview',
  [RIDER_REVIEW] : 'Review',
  [ORDER_STATUS] : 'IncomingOrder',
  [ORDER_CHAT]: 'Chat'
}

export const NOTIFICATION_CONSTANTS = {
  title : "You have a new notification"
}

export const orderConstants = {
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  DELIVERED: "DELIVERED",
  PREPARING: "PREPARING",
  PREPARED: "PREPARED",
  CANCELLED: "CANCELLED",
  PICKED: "PICKED",
  ASSIGNED: "ASSIGNED",
  ARRIVED: "ARRIVED",
  WATING: 'WAITING',
  INCOMINGORDER: "INCOMINGORDER",
  REFUNDED: "REFUNDED",
  PENDING: "PENDING"
}

export const orderInfoUrl = `${BASE_URL}orders/orderInfo`
export const ACCEPTANCE_TIME = 2 // 2 min acceptance limit