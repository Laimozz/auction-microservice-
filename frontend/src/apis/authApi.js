import axiosInstance from './axiosInstance';
import API from '../constants/api';

/**
 * authApi — Tất cả các lời gọi HTTP liên quan đến xác thực
 * URL lấy từ constants/api.js, không hardcode.
 */

/** Đăng ký tài khoản mới — POST /api/auth/register */
export const registerApi = (data) =>
  axiosInstance.post(API.AUTH.REGISTER, data);

/** Đăng nhập — POST /api/auth/login */
export const loginApi = (data) =>
  axiosInstance.post(API.AUTH.LOGIN, data);

/** Làm mới accessToken — POST /api/auth/refresh */
export const refreshTokenApi = (refreshToken) =>
  axiosInstance.post(API.AUTH.REFRESH, { refreshToken });