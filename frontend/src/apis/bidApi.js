import axiosInstance from './axiosInstance';
import API from '../constants/api';

/** Đặt giá (cần đăng nhập) */
export const placeBidApi = (auctionId, amount) =>
  axiosInstance.post(API.BIDS.PLACE(auctionId), { amount });

/** Lịch sử đặt giá của phiên (public) */
export const getBidHistoryApi = (auctionId) =>
  axiosInstance.get(API.BIDS.HISTORY(auctionId));

/** Bảng xếp hạng bidder (public) */
export const getBidRankingApi = (auctionId) =>
  axiosInstance.get(API.BIDS.RANKING(auctionId));

export const getMyBidParticipationsApi = () =>
  axiosInstance.get(API.BIDS.MY_PARTICIPATIONS);
