import axiosInstance from './axiosInstance';
import API from '../constants/api';

export const getMyProfileApi = () => axiosInstance.get(API.USERS.ME);

export const getUserProfileByIdApi = (userId) => axiosInstance.get(API.USERS.PROFILE(userId));

export const updateMyProfileApi = (payload) => axiosInstance.put(API.USERS.ME, payload);
