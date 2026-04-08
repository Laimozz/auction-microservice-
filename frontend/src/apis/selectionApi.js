import axiosInstance from './axiosInstance';
import API from '../constants/api';

export const confirmAuctionWinnerApi = (auctionId) =>
  axiosInstance.post(API.SELECTIONS.CONFIRM(auctionId));

export const getSelectionByAuctionApi = (auctionId) =>
  axiosInstance.get(API.SELECTIONS.BY_AUCTION(auctionId));

export const listMySelectionsApi = () =>
  axiosInstance.get(API.SELECTIONS.MY);

export const getWinnerContactApi = (selectionId) =>
  axiosInstance.get(API.SELECTIONS.CONTACT(selectionId));

export const updateSelectionStatusApi = (selectionId, status) =>
  axiosInstance.put(API.SELECTIONS.UPDATE_STATUS(selectionId), { status });
