import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPendingItemsApi } from '../../apis/itemApi';
import ROUTES, { adminReviewDetailPath } from '../../constants/routes';
import './AdminReview.css';

const formatDate = (value) => {
  if (!value) return '--';
  return new Date(value).toLocaleString('vi-VN');
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const sortByCreatedDesc = (items) =>
  [...items].sort((left, right) => new Date(right?.createdAt || 0) - new Date(left?.createdAt || 0));

const AdminReviewList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getPendingItemsApi()
      .then((response) => {
        const nextItems = Array.isArray(response?.data) ? response.data : [];
        setItems(sortByCreatedDesc(nextItems));
      })
      .catch(() => setError('Không thể tải danh sách bài chờ duyệt.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-page admin-review-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <h1>Dashboard duyệt bài</h1>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.ADMIN_REVIEW_HISTORY} className="app-btn-secondary">
            Lịch sử đã duyệt
          </Link>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Sản phẩm chờ duyệt</h2>
          </div>
        </div>

        {loading && <div className="app-loading">Đang tải bài chờ duyệt...</div>}
        {error && <div className="app-error">{error}</div>}
        {!loading && !error && items.length === 0 && (
          <div className="app-empty">Hiện không có sản phẩm nào đang chờ admin duyệt.</div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="admin-review-list">
            {items.map((item) => (
              <article key={item.id} className="admin-review-card">
                <div className="admin-review-cover">
                  {item?.imageUrls?.[0] ? (
                    <img src={item.imageUrls[0]} alt={item.name} />
                  ) : (
                    <span>{String(item?.name || 'P').charAt(0)}</span>
                  )}
                </div>

                <div className="admin-review-copy">
                  <h3>{item.name || `Sản phẩm #${item.id}`}</h3>
                  <p>{item.description || 'Chưa có mô tả.'}</p>

                  <div className="admin-review-meta">
                    <span>Danh mục: {item.category || 'Khác'}</span>
                    <span>Giá khởi điểm: {formatCurrency(item.startingPrice)}</span>
                    <span>Bước nhảy: {formatCurrency(item.bidStep || 1000)}</span>
                    <span>Seller ID: {item.sellerId}</span>
                    <span>Ngày gửi: {formatDate(item.createdAt)}</span>
                  </div>
                </div>

                <div className="admin-review-actions">
                  <Link to={adminReviewDetailPath(item.id)} className="app-btn-secondary">
                    Xem chi tiết duyệt bài
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminReviewList;
