import axios from 'axios';
import API, { BASE_URL } from '../constants/api';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAuthSession,
} from '../utils/authStorage';

/**
 * Axios instance dung chung cho toan bo app.
 * Tu dong gan access token va thu refresh khi gap 401.
 */
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (config.data instanceof FormData) {
      delete config.headers?.['Content-Type'];
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isRefreshRequest = originalRequest?.url?.endsWith(API.AUTH.REFRESH);

    if (error.response?.status === 401 && !originalRequest?._retry && !isRefreshRequest) {
      originalRequest._retry = true;

      try {
        const refreshToken = getRefreshToken();

        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${BASE_URL}${API.AUTH.REFRESH}`, { refreshToken });
        const {
          accessToken,
          refreshToken: nextRefreshToken,
          username,
          role,
        } = response.data;

        setAuthSession({
          accessToken,
          refreshToken: nextRefreshToken,
          username,
          role,
        });

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch {
        clearAuthSession();
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
