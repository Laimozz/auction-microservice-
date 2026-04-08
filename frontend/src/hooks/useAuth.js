import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi, registerApi } from '../apis/authApi';
import ROUTES from '../constants/routes';
import {
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  setAuthSession,
} from '../utils/authStorage';
import extractApiError from '../utils/extractApiError';

const useAuth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async ({ username, password }) => {
    setLoading(true);
    setError('');

    try {
      const response = await loginApi({ username, password });
      const { accessToken, refreshToken, role, username: savedUsername } = response.data;

      setAuthSession({
        accessToken,
        refreshToken,
        username: savedUsername || username,
        role,
      });

      navigate(ROUTES.ROOT, { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Đăng nhập thất bại. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ username, password }) => {
    setLoading(true);
    setError('');

    try {
      await registerApi({ username, password });
      navigate(ROUTES.LOGIN, {
        replace: true,
        state: { registered: true, username },
      });
    } catch (err) {
      setError(extractApiError(err, 'Đăng ký thất bại. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAuthSession();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const getUser = () => getStoredUser();
  const isAuthenticated = () => !!getAccessToken();

  return { login, register, logout, getUser, isAuthenticated, loading, error, setError };
};

export default useAuth;
