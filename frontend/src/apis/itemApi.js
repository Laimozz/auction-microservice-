import axiosInstance from './axiosInstance';
import API from '../constants/api';

export const createItemApi = (payload, images = []) => {
  const formData = new FormData();
  const dataBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });

  formData.append('data', dataBlob);
  images.forEach((image) => formData.append('images', image));

  return axiosInstance.post(API.ITEMS.CREATE, formData);
};

export const updatePendingItemApi = (id, payload, images = []) => {
  const formData = new FormData();
  const dataBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });

  formData.append('data', dataBlob);
  images.forEach((image) => formData.append('images', image));

  return axiosInstance.put(API.ITEMS.UPDATE(id), formData);
};

export const getMyItemsApi = () => axiosInstance.get(API.ITEMS.MY);

export const getItemApi = (id) => axiosInstance.get(API.ITEMS.DETAIL(id));

export const getPendingItemsApi = () => axiosInstance.get(API.ITEMS.PENDING);

export const getAdminReviewHistoryApi = () => axiosInstance.get(API.ITEMS.ADMIN_HISTORY);

export const approveItemApi = (id) => axiosInstance.put(API.ITEMS.APPROVE(id));

export const rejectItemApi = (id, reason) => axiosInstance.put(API.ITEMS.REJECT(id), { reason });
