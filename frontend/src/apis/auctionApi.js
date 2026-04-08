import axiosInstance from './axiosInstance';
import API from '../constants/api';

export const listAuctionsApi = () => axiosInstance.get(API.AUCTIONS.LIST);

export const listMyAuctionsApi = () => axiosInstance.get(API.AUCTIONS.MY);

export const getAuctionApi = (id) => axiosInstance.get(API.AUCTIONS.DETAIL(id));

export const createAuctionFromItemApi = (itemId) =>
  axiosInstance.post(API.AUCTIONS.FROM_ITEM(itemId));

export const endAuctionApi = (id) => axiosInstance.put(API.AUCTIONS.END(id));
