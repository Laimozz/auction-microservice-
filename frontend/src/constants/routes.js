const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ABOUT: '/about',
  AUCTIONS: '/auctions',
  AUCTION_DETAIL: '/auctions/:id',

  ADD_ITEM: '/items/new',
  MY_ITEMS: '/my/items',
  ITEM_DETAIL: '/items/:id',
  MY_AUCTIONS: '/my/auctions',
  MY_BIDS: '/my/bids',
  PROFILE: '/profile',
  ADMIN_REVIEW: '/admin/review',
  ADMIN_REVIEW_HISTORY: '/admin/review/history',
  ADMIN_REVIEW_DETAIL: '/admin/review/:id',
};

export const auctionDetailPath = (id) => `/auctions/${id}`;
export const itemDetailPath = (id) => `/items/${id}`;
export const adminReviewDetailPath = (id) => `/admin/review/${id}`;

export default ROUTES;
