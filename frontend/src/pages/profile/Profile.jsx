import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROLES } from '../../constants/authConstants';
import { getMyProfileApi, updateMyProfileApi } from '../../apis/userApi';
import ROUTES from '../../constants/routes';
import { getStoredUser } from '../../utils/authStorage';
import './Profile.css';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  bio: '',
};

const normalizeText = (value) => (value == null ? '' : String(value));

const normalizeProfile = (payload) => ({
  fullName: normalizeText(payload?.fullName),
  email: normalizeText(payload?.email),
  phone: normalizeText(payload?.phone),
  address: normalizeText(payload?.address),
  bio: normalizeText(payload?.bio),
  userId: payload?.userId,
});

const Profile = () => {
  const user = getStoredUser();
  const isAdmin = user?.role === ROLES.ADMIN;
  const [profile, setProfile] = useState({ ...EMPTY_FORM, userId: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    getMyProfileApi()
      .then((response) => {
        const normalized = normalizeProfile(response?.data);
        setProfile(normalized);
        setForm(normalized);
      })
      .catch(() => setError('Không tải được hồ sơ cá nhân.'))
      .finally(() => setLoading(false));
  }, []);

  const hasChanges = useMemo(
    () =>
      JSON.stringify(form) !==
      JSON.stringify({
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
        bio: profile.bio,
      }),
    [form, profile]
  );

  const contactComplete = Boolean(form.email && form.phone);
  const avatarText = String(user?.username || 'U').trim().charAt(0).toUpperCase() || 'U';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
    setNotice('');
  };

  const handleReset = () => {
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      bio: profile.bio,
    });
    setError('');
    setNotice('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!hasChanges || saving) {
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');

    try {
      const response = await updateMyProfileApi({
        fullName: form.fullName.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        bio: form.bio.trim() || null,
      });

      const normalized = normalizeProfile(response?.data);
      setProfile(normalized);
      setForm(normalized);
      setNotice('Đã lưu thay đổi hồ sơ.');
    } catch {
      setError('Cập nhật hồ sơ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-page-wide profile-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <span className="app-eyebrow">Tài khoản</span>
          <h1>Hồ sơ cá nhân</h1>
          <p>Cập nhật email và số điện thoại đầy đủ để seller có thể liên hệ winner sau khi xác nhận kết thúc phiên.</p>
        </div>
      </section>

      <section className="profile-layout">
        <aside className="app-panel profile-sidebar">
          <div className="profile-summary">
            <div className="profile-avatar-fallback">{avatarText}</div>
            <h2>{form.fullName || user?.username || 'Tài khoản người dùng'}</h2>
            <p>{user?.role || 'USER'}</p>
          </div>

          <div className="profile-status-card">
            <span className={`app-tag ${contactComplete ? 'app-tag-primary' : 'app-tag-danger'}`}>
              {contactComplete ? 'Đủ thông tin liên hệ' : 'Thiếu thông tin liên hệ'}
            </span>
            <p>
              {contactComplete
                ? 'Email và số điện thoại đã sẵn sàng để phục vụ bước liên hệ winner.'
                : 'Bạn nên cập nhật email và số điện thoại trước khi tham gia hoặc chốt giao dịch.'}
            </p>
          </div>

          <div className="profile-shortcuts">
            <Link to={ROUTES.MY_ITEMS} className="profile-shortcut">
              <strong>Sản phẩm của tôi</strong>
              <span>Quản lý các sản phẩm đã đăng</span>
            </Link>
            <Link to={ROUTES.MY_AUCTIONS} className="profile-shortcut">
              <strong>Phiên của tôi</strong>
              <span>Theo dõi các phiên do bạn tạo</span>
            </Link>
            {!isAdmin && (
              <Link to={ROUTES.MY_BIDS} className="profile-shortcut">
                <strong>Lịch sử bid</strong>
                <span>Xem các phiên mà bạn đã từng tham gia đặt giá</span>
              </Link>
            )}
            <Link to={ROUTES.ADD_ITEM} className="profile-shortcut">
              <strong>Thêm sản phẩm</strong>
              <span>Tạo nhanh một bài đăng mới</span>
            </Link>
          </div>
        </aside>

        <section className="app-panel profile-form-panel">
          <div className="app-panel-head">
            <div>
              <h2>Cập nhật thông tin</h2>
              <p>Trang hồ sơ chỉ giữ đúng vai trò chỉnh sửa thông tin cá nhân và liên hệ.</p>
            </div>

            <button type="button" className="app-btn-ghost" onClick={handleReset} disabled={!hasChanges || saving}>
              Hoàn tác
            </button>
          </div>

          {loading && <div className="app-loading">Đang tải hồ sơ...</div>}
          {error && <div className="app-error">{error}</div>}
          {notice && <div className="app-success">{notice}</div>}

          {!loading && (
            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-form-grid">
                <label>
                  <span>Họ và tên</span>
                  <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Nhập họ và tên" />
                </label>

                <label>
                  <span>Email</span>
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="email@example.com" />
                </label>

                <label>
                  <span>Số điện thoại</span>
                  <input name="phone" value={form.phone} onChange={handleChange} placeholder="09xxxxxxxx" />
                </label>

                <label>
                  <span>Địa chỉ</span>
                  <input name="address" value={form.address} onChange={handleChange} placeholder="Nhập địa chỉ" />
                </label>

                <label className="profile-field-full">
                  <span>Giới thiệu ngắn</span>
                  <textarea
                    name="bio"
                    rows="4"
                    value={form.bio}
                    onChange={handleChange}
                    placeholder="Mô tả ngắn về bạn"
                  />
                </label>
              </div>

              <div className="profile-form-actions">
                <button type="submit" className="app-btn-primary" disabled={!hasChanges || saving}>
                  {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
                </button>
              </div>
            </form>
          )}
        </section>
      </section>
    </div>
  );
};

export default Profile;
