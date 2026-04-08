import { Link } from 'react-router-dom';
import ROUTES from '../../constants/routes';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <strong>Gavel</strong>
          <p>
            Nền tảng đấu giá trực tuyến giúp người bán đăng sản phẩm, admin duyệt bài và người mua
            tham gia trả giá minh bạch.
          </p>
          <span>© {year} Gavel. All rights reserved.</span>
        </div>

        <div className="footer-links">
          <h4>Khám phá</h4>
          <Link to={ROUTES.ROOT}>Trang chủ</Link>
          <Link to={ROUTES.ADD_ITEM}>Thêm sản phẩm</Link>
          <Link to={ROUTES.AUCTIONS}>Phiên đấu giá</Link>
          <Link to={ROUTES.ABOUT}>About Us</Link>
        </div>

        <div className="footer-links">
          <h4>Tài khoản</h4>
          <Link to={ROUTES.MY_ITEMS}>Sản phẩm của tôi</Link>
          <Link to={ROUTES.MY_AUCTIONS}>Phiên của tôi</Link>
          <Link to={ROUTES.PROFILE}>Hồ sơ</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
