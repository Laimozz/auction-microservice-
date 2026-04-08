/**
 * API ENDPOINTS - định nghĩa toàn bộ URL gọi backend.
 *
 * BASE_URL trỏ vào /api để tận dụng proxy Vite khi dev.
 * Trong Docker, nginx proxy /api → gateway.
 */
export const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

const API = {
  AUTH: {
    LOGIN:    '/auth/login',
    REGISTER: '/auth/register',
    REFRESH:  '/auth/refresh',
  },
  AUCTIONS: {
    LIST:        '/auctions',
    MY:          '/auctions/my',
    DETAIL:      (id) => `/auctions/${id}`,
    FROM_ITEM:   (itemId) => `/auctions/from-item/${itemId}`,
    END:         (id) => `/auctions/${id}/end`,
  },
  BIDS: {
    PLACE:   (auctionId) => `/bids/${auctionId}`,
    HISTORY: (auctionId) => `/bids/${auctionId}/history`,
    RANKING: (auctionId) => `/bids/${auctionId}/ranking`,
    MY_PARTICIPATIONS: '/bids/my/participations',
  },
  USERS: {
    ME: '/users/me',
    PROFILE: (userId) => `/users/${userId}/profile`,
  },
  ITEMS: {
    CREATE: '/items',
    MY: '/items/my',
    DETAIL: (id) => `/items/${id}`,
    UPDATE: (id) => `/items/${id}`,
    PENDING: '/items/pending',
    ADMIN_HISTORY: '/items/admin/history',
    APPROVE: (id) => `/items/${id}/approve`,
    REJECT: (id) => `/items/${id}/reject`,
  },
  SELECTIONS: {
    CONFIRM: (auctionId) => `/selections/auction/${auctionId}/confirm`,
    BY_AUCTION: (auctionId) => `/selections/auction/${auctionId}`,
    MY: '/selections/my',
    CONTACT: (selectionId) => `/selections/${selectionId}/contact`,
    UPDATE_STATUS: (selectionId) => `/selections/${selectionId}/status`,
  },
};

export default API;
