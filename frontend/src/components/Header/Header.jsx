import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ROLES } from '../../constants/authConstants';
import ROUTES from '../../constants/routes';
import formatRole from '../../utils/formatRole';
import { clearAuthSession, getStoredUser } from '../../utils/authStorage';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const user = getStoredUser();
  const isAdmin = user?.role === ROLES.ADMIN;

  const navItems = useMemo(() => {
    const items = [
      { to: ROUTES.ROOT, label: 'Trang chủ' },
      { to: ROUTES.AUCTIONS, label: 'Phiên đấu giá' },
      { to: ROUTES.ABOUT, label: 'Về chúng tôi' },
    ];

    if (!isAdmin) {
      items.splice(1, 0, { to: ROUTES.ADD_ITEM, label: 'Thêm sản phẩm' });
    }

    if (isAdmin) {
      items.push({ to: ROUTES.ADMIN_REVIEW, label: 'Duyệt bài' });
    }

    return items;
  }, [isAdmin]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setMenuOpen(false);
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const avatarLabel = String(user?.username ?? 'U').trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="header">
      <div className="header-inner">
        <Link to={ROUTES.ROOT} className="header-brand" aria-label="Về trang chủ Gavel">
          <span className="header-brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16" />
              <path d="M7 7v9a5 5 0 0 0 10 0V7" />
              <path d="M9 4h6" />
              <path d="M12 4v16" />
            </svg>
          </span>

          <span className="header-brand-copy">
            <strong>Gavel</strong>
            <span>Nền tảng đấu giá sản phẩm</span>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `header-nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-right">
          {!user && (
            <div className="header-auth-links">
              <Link to={ROUTES.LOGIN} className="header-auth-link">
                Đăng nhập
              </Link>
              <Link to={ROUTES.REGISTER} className="header-auth-btn">
                Đăng ký
              </Link>
            </div>
          )}

          {user && (
            <div className="header-user-menu" ref={menuRef}>
              <button
                type="button"
                className="header-avatar-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Mở menu tài khoản"
              >
                <span className="header-avatar">{avatarLabel}</span>
              </button>

              {menuOpen && (
                <div className="header-dropdown">
                  <div className="header-dropdown-user">
                    <strong>{user.username}</strong>
                    <span>{formatRole(user.role)}</span>
                  </div>

                  <div className="header-dropdown-links">
                    <Link to={ROUTES.MY_ITEMS} onClick={() => setMenuOpen(false)}>
                      Sản phẩm của tôi
                    </Link>
                    <Link to={ROUTES.MY_AUCTIONS} onClick={() => setMenuOpen(false)}>
                      Phiên của tôi
                    </Link>
                    {!isAdmin && (
                      <Link to={ROUTES.MY_BIDS} onClick={() => setMenuOpen(false)}>
                        Lịch sử bid
                      </Link>
                    )}
                    <Link to={ROUTES.PROFILE} onClick={() => setMenuOpen(false)}>
                      Hồ sơ
                    </Link>
                  </div>

                  <button type="button" className="header-logout-btn" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
