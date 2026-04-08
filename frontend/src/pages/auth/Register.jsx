import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import ROUTES from '../../constants/routes';
import './Register.css';

const IconUser = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconLock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconEye = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconEyeOff = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const IconAlert = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const IconShield = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const getStrength = (password) => {
  if (!password) return { score: 0, label: '', cls: '' };

  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Yếu', cls: 'weak' };
  if (score <= 2) return { score: 2, label: 'Trung bình', cls: 'medium' };
  return { score: 3, label: 'Mạnh', cls: 'strong' };
};

const Register = () => {
  const { register, loading, error, setError } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength = getStrength(formData.password);

  const handleChange = (event) => {
    setError('');
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.username || !formData.password || !formData.confirmPassword) {
      setError('Vui lòng điền đầy đủ thông tin.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    await register({
      username: formData.username,
      password: formData.password,
    });
  };

  return (
    <div className="register-shell">
      <span className="register-ambient register-ambient-one" aria-hidden="true" />
      <span className="register-ambient register-ambient-two" aria-hidden="true" />
      <section className="register-card">
        <div className="register-brand">
          <span className="register-brand-icon">
            <IconShield />
          </span>
          <span className="register-brand-name">Gavel</span>
        </div>

        <div className="register-card-header">
          <h1>Đăng ký</h1>
          <p>Tạo tài khoản mới để bắt đầu sử dụng hệ thống.</p>
        </div>

        {error && (
          <div className="register-error">
            <IconAlert />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="register-field">
            <label htmlFor="reg-username">Tên đăng nhập</label>
            <div className="register-input-wrap">
              <span className="register-input-icon">
                <IconUser />
              </span>
              <input
                id="reg-username"
                name="username"
                type="text"
                className="register-input"
                placeholder="Nhập tên đăng nhập"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="reg-password">Mật khẩu</label>
            <div className="register-input-wrap">
              <span className="register-input-icon">
                <IconLock />
              </span>
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="register-input"
                placeholder="Nhập mật khẩu"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="register-toggle-password"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <IconEyeOff /> : <IconEye />}
              </button>
            </div>

            {formData.password && (
              <div className="register-password-strength">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className={`register-strength-bar ${strength.score >= item ? `active-${strength.cls}` : ''}`}
                  />
                ))}
                <span className={`register-strength-label ${strength.cls}`}>{strength.label}</span>
              </div>
            )}
          </div>

          <div className="register-field">
            <label htmlFor="reg-confirm">Xác nhận mật khẩu</label>
            <div className="register-input-wrap">
              <span className="register-input-icon">
                <IconLock />
              </span>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                className="register-input"
                placeholder="Nhập lại mật khẩu"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="register-toggle-password"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label={showConfirm ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
              >
                {showConfirm ? <IconEyeOff /> : <IconEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="register-submit" disabled={loading}>
            {loading ? (
              <span className="register-btn-loading">
                <span className="register-spinner" />
                Đang tạo tài khoản...
              </span>
            ) : (
              'Đăng ký'
            )}
          </button>
        </form>

        <p className="register-switch">
          Đã có tài khoản? <Link to={ROUTES.LOGIN}>Đăng nhập</Link>
        </p>
      </section>
    </div>
  );
};

export default Register;
